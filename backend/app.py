from flask import Flask, jsonify, request
from flask_cors import CORS
import json
import os
import openai

app = Flask(__name__)
CORS(app)

openai.api_key = os.getenv("OPENAI_API_KEY")

@app.route('/api/physiotherapists')
def get_physiotherapists():
    with open('physiotherapists.json', 'r') as f:
        data = json.load(f)
    return jsonify(data)

@app.route('/api/chat', methods=['POST'])
def chat():
    if not openai.api_key:
        return jsonify({"error": "OpenAI API key not configured"}), 500

    data = request.get_json()
    user_message = data.get('message')

    if not user_message:
        return jsonify({"error": "No message provided"}), 400

    try:
        response = openai.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are a helpful physiotherapy assistant. Provide concise and helpful advice. You can also suggest exercises with clear instructions."},
                {"role": "user", "content": user_message}
            ]
        )
        return jsonify({"reply": response.choices[0].message.content})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
