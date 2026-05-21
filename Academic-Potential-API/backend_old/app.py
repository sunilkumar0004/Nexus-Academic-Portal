from flask import Flask, request, jsonify
from flask_cors import CORS
from model import predict_potential
import os

app = Flask(__name__)
# Enable CORS for the frontend to communicate with this API
CORS(app)

@app.route('/')
def home():
    return jsonify({"message": "Academic Potential API is running!"})

@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        
        # Extract features from request
        input_data = {
            'CGPA': float(data.get('cgpa', 0)),
            'Attendance': float(data.get('attendance', 0)),
            'Internships': float(data.get('internships', 0)),
            'Extracurriculars': float(data.get('extracurriculars', 0)),
            'TechnicalSkills': float(data.get('technicalSkills', 0))
        }
        
        # Use the model to predict
        score = predict_potential(input_data)
        
        # Determine recommended companies based on score
        companies = []
        if score >= 75:
            companies = [
                {"name": "Google", "role": "Software Engineer", "logo": "🌐"},
                {"name": "Microsoft", "role": "SDE 1", "logo": "🪟"},
                {"name": "Amazon", "role": "SDE", "logo": "📦"}
            ]
        elif score >= 50:
            companies = [
                {"name": "Accenture", "role": "Associate SWE", "logo": "🏢"},
                {"name": "TCS", "role": "Systems Engineer", "logo": "💻"},
                {"name": "Infosys", "role": "Systems Engineer", "logo": "⚙️"}
            ]
        else:
            companies = [
                {"name": "Tech Startups", "role": "Junior Developer", "logo": "🚀"},
                {"name": "Local Agencies", "role": "Web Developer", "logo": "📱"},
                {"name": "Internships", "role": "Trainee", "logo": "🎓"}
            ]
        
        return jsonify({
            'success': True,
            'employment_potential_score': round(score, 2),
            'recommended_companies': companies
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 400

if __name__ == '__main__':
    # Ensure the data directory exists
    os.makedirs('data', exist_ok=True)
    app.run(debug=True, port=5000)
