import pandas as pd
import numpy as np
import os

def generate_mock_data(num_samples=1000):
    np.random.seed(42)
    
    # Factors
    # 1. CGPA (0 to 10)
    cgpa = np.random.normal(7.5, 1.5, num_samples)
    cgpa = np.clip(cgpa, 0, 10)
    
    # 2. Attendance percentage (0 to 100)
    attendance = np.random.normal(80, 15, num_samples)
    attendance = np.clip(attendance, 0, 100)
    
    # 3. Number of Internships (0 to 5)
    internships = np.random.poisson(1.0, num_samples)
    internships = np.clip(internships, 0, 5)
    
    # 4. Extracurricular Activity Score (0 to 10)
    extracurriculars = np.random.normal(5, 2.5, num_samples)
    extracurriculars = np.clip(extracurriculars, 0, 10)
    
    # 5. Technical Skill Score (0 to 100)
    technical_skills = np.random.normal(65, 20, num_samples)
    technical_skills = np.clip(technical_skills, 0, 100)
    
    # Calculate Employment Potential Score (0 to 100) based on weighted factors + some noise
    # Weights: CGPA: 30%, Tech Skills: 40%, Internships: 15%, Attendance: 10%, Extra: 5%
    potential_score = (
        (cgpa / 10) * 30 + 
        (technical_skills / 100) * 40 + 
        (internships / 5) * 15 + 
        (attendance / 100) * 10 + 
        (extracurriculars / 10) * 5
    )
    
    # Add noise
    noise = np.random.normal(0, 5, num_samples)
    potential_score += noise
    potential_score = np.clip(potential_score, 0, 100)
    
    # Create DataFrame
    df = pd.DataFrame({
        'CGPA': cgpa,
        'Attendance': attendance,
        'Internships': internships,
        'Extracurriculars': extracurriculars,
        'TechnicalSkills': technical_skills,
        'EmploymentPotential': potential_score
    })
    
    # Save to CSV
    os.makedirs('data', exist_ok=True)
    df.to_csv('data/academic_data.csv', index=False)
    print("Mock data generated at 'data/academic_data.csv'")

if __name__ == "__main__":
    generate_mock_data()
