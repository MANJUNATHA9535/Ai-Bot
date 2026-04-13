from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from groq import Groq
from dotenv import load_dotenv

# Load environment variables from the backend/.env file
env_path = os.path.join(os.path.dirname(__file__), '.env')
loaded = load_dotenv(env_path)
frontend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'frontend'))
app = Flask(__name__, static_folder=frontend_dir, static_url_path='')
CORS(app)  # Enable CORS for frontend

api_key = os.getenv('GROQ_API_KEY')
model_name = os.getenv('GROQ_MODEL_NAME', 'openai/gpt-oss-20b')
if not api_key:
    raise RuntimeError(
        'GROQ_API_KEY is missing. Add it to backend/.env or set it as a system environment variable.'
    )

app.logger.info(
    f"Loaded .env: {loaded}, GROQ_API_KEY set: {'yes' if api_key else 'no'}, "
    f"GROQ_MODEL_NAME={model_name}"
)

client = Groq(api_key=api_key)

FALLBACK_MODELS = [
    model_name,
    'openai/gpt-oss-20b',
    'openai/gpt-oss-120b',
    'mistral-saba-24b',
    'llama-3.3-70b-versatile',
    'llama-3.1-8b-instant',
]

@app.route('/')
def serve_frontend():
    return app.send_static_file('index.html')

def create_chat_completion(prompt, max_tokens):
    attempted = []

    for candidate in dict.fromkeys(FALLBACK_MODELS):
        try:
            response = client.chat.completions.create(
                model=candidate,
                messages=[
                    {"role": "system", "content": "You are a helpful assistant."},
                    {"role": "user", "content": prompt},
                ],
                max_tokens=max_tokens,
                temperature=0.7,
            )

            content = ''
            try:
                content = response.choices[0].message.content
                if content is not None:
                    content = content.strip()
            except Exception:
                content = ''

            app.logger.info(
                f"Model {candidate} produced content length {len(content)}: {repr(content[:80])}"
            )

            if not content:
                attempted.append(f"{candidate}: empty response")
                continue

            return response
        except Exception as e:
            message = str(e)
            attempted.append(f"{candidate}: {message}")
            if 'model_not_found' in message or 'decommissioned' in message or 'invalid_request_error' in message:
                continue
            raise

    raise RuntimeError('No available Groq model worked. Tried: ' + ' | '.join(attempted))

@app.route('/generate_question', methods=['POST'])
def generate_question():
    data = request.json
    topic = data.get('topic', '')
    if not topic:
        return jsonify({'error': 'Topic is required'}), 400

    try:
        prompt = f"Generate a professional interview question on the topic: {topic}. Make it concise and relevant."
        response = create_chat_completion(prompt, max_tokens=100)
        question = response.choices[0].message.content.strip()
        return jsonify({'question': question})
    except Exception as e:
        message = str(e)
        if 'invalid_api_key' in message or 'Invalid API Key' in message:
            message = 'Invalid Groq API key. Please verify your key in backend/.env or environment variables.'
        return jsonify({'error': message}), 500

@app.route('/evaluate_answer', methods=['POST'])
def evaluate_answer():
    data = request.json
    question = data.get('question', '')
    answer = data.get('answer', '')
    if not question or not answer:
        return jsonify({'error': 'Question and answer are required'}), 400
    
    try:
        prompt = f"""Evaluate this interview answer.
Question: {question}
Answer: {answer}

Provide constructive feedback and a score from 0 to 10 based on relevance, completeness, and quality.
Format your response as:
Feedback: [your feedback here]
Score: [number from 0-10]"""

        response = create_chat_completion(prompt, max_tokens=300)
        content = response.choices[0].message.content.strip()
        
        # Parse feedback and score
        lines = content.split('\n')
        feedback = ""
        score = 0
        for line in lines:
            if line.startswith('Feedback:'):
                feedback = line.replace('Feedback:', '').strip()
            elif line.startswith('Score:'):
                try:
                    score = int(line.replace('Score:', '').strip())
                    score = max(0, min(10, score))  # Clamp to 0-10
                except:
                    score = 5  # Default
        
        return jsonify({'feedback': feedback, 'score': score})
    except Exception as e:
        message = str(e)
        if 'invalid_api_key' in message or 'Invalid API Key' in message:
            message = 'Invalid Groq API key. Please verify your key in backend/.env or environment variables.'
        elif 'model_decommissioned' in message or 'decommissioned' in message:
            message = (
                f'The model {model_name} is no longer supported. '
                'Update GROQ_MODEL_NAME in backend/.env to a supported model like groq-1.7-mini.'
            )
        return jsonify({'error': message}), 500

if __name__ == '__main__':
    app.run(debug=True)