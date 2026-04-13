# AI Interview Preparation Bot

A professional web application for practicing interview questions with AI-powered feedback.

## Features

- AI-generated interview questions based on user-specified topics
- Real-time answer evaluation with constructive feedback
- Scoring system (0-10 scale)
- Conversation history tracking
- Dark/Light mode toggle
- Responsive design for mobile and desktop
- Loading animations and smooth transitions

## Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Python Flask
- **AI**: Groq API with Mixtral model
- **Styling**: Custom CSS with animations

## Setup Instructions

### Prerequisites

- Python 3.8 or higher
- A Groq API key (get one from [groq.com](https://groq.com))

### Installation

1. **Clone or download the project** to your local machine.

2. **Install Python dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up environment variables**:
   - Create a `.env` file in the `backend` directory
   - Add your Groq API key:
     ```
     GROQ_API_KEY=your_api_key_here
     ```
   - Optionally set a current Groq model name:
     ```
     GROQ_MODEL_NAME=openai/gpt-oss-20b
     ```
   - If your model is unavailable, change `GROQ_MODEL_NAME` to a supported model such as `openai/gpt-oss-20b` or `openai/gpt-oss-120b`.

4. **Start the backend server**:
   ```bash
   cd backend
   python app.py
   ```
   The server will run on `http://localhost:5000`

5. **Open the frontend**:
   - Open `frontend/index.html` in your web browser
   - Or serve it with a local server (e.g., using VS Code Live Server extension)

### Usage

1. Enter a topic (e.g., "Data Structures", "Machine Learning")
2. Click "Generate Question" to get an AI-generated interview question
3. Type your answer in the text area
4. Click "Submit Answer" to receive AI feedback and a score
5. Use "Next Question" to practice more
6. View your conversation history in the History tab

## Project Structure

```
ai-interview-bot/
├── frontend/
│   ├── index.html      # Main HTML file
│   ├── styles.css      # CSS styles and animations
│   └── script.js       # JavaScript functionality
├── backend/
│   └── app.py          # Flask backend with API endpoints
├── requirements.txt    # Python dependencies
└── README.md          # This file
```

## API Endpoints

### POST /generate_question
Generates an interview question based on a topic.

**Request Body:**
```json
{
  "topic": "string"
}
```

**Response:**
```json
{
  "question": "string"
}
```

### POST /evaluate_answer
Evaluates a user's answer and provides feedback.

**Request Body:**
```json
{
  "question": "string",
  "answer": "string"
}
```

**Response:**
```json
{
  "feedback": "string",
  "score": 0-10
}
```

## Customization

- Modify the CSS in `frontend/styles.css` to change the appearance
- Adjust the AI prompts in `backend/app.py` for different evaluation criteria
- Add more features like user authentication or advanced analytics

## Troubleshooting

- **CORS errors**: Make sure the backend is running and CORS is enabled
- **API errors**: Check your Groq API key and internet connection
- **Empty responses**: Ensure all required fields are filled

## License

This project is open source and available under the MIT License.