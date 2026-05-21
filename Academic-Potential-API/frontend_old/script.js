document.getElementById('evaluationForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // UI Elements
    const btn = document.getElementById('submitBtn');
    const placeholder = document.getElementById('resultPlaceholder');
    const content = document.getElementById('resultContent');
    const scoreCircle = document.getElementById('scoreCircle');
    const scoreValue = document.getElementById('scoreValue');
    const verdictText = document.getElementById('verdictText');
    
    // Set loading state
    btn.classList.add('loading');
    btn.disabled = true;
    
    // Gather data
    const data = {
        cgpa: document.getElementById('cgpa').value,
        attendance: document.getElementById('attendance').value,
        internships: document.getElementById('internships').value,
        extracurriculars: document.getElementById('extracurriculars').value,
        technicalSkills: document.getElementById('technicalSkills').value
    };

    try {
        // Make API request to our Flask backend
        const response = await fetch('http://localhost:5000/api/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        
        if(result.success) {
            // Hide placeholder, show content
            placeholder.classList.add('hidden');
            content.classList.remove('hidden');
            
            const score = result.employment_potential_score;
            
            // Animate Score Number
            animateValue(scoreValue, 0, Math.round(score), 1500);
            
            // Set circle dasharray (circumference is 100 in our svg viewbox setup)
            setTimeout(() => {
                scoreCircle.setAttribute('stroke-dasharray', `${score}, 100`);
                
                // Color Logic based on score
                let color, verdict;
                if(score < 50) {
                    color = '#ef4444'; // Red
                    verdict = 'Low Potential';
                    verdictText.className = 'verdict low';
                } else if(score < 75) {
                    color = '#f59e0b'; // Yellow/Orange
                    verdict = 'Moderate Potential';
                    verdictText.className = 'verdict medium';
                } else {
                    color = '#10b981'; // Green
                    verdict = 'High Potential';
                    verdictText.className = 'verdict high';
                }
                
                scoreCircle.style.stroke = color;
                verdictText.textContent = verdict;
            }, 100);
            
            // Render Recommended Companies
            const companiesSection = document.getElementById('companiesSection');
            const companyList = document.getElementById('companyList');
            
            companyList.innerHTML = ''; // Clear previous
            companiesSection.classList.add('hidden'); // Hide initially
            
            if (result.recommended_companies && result.recommended_companies.length > 0) {
                setTimeout(() => {
                    companiesSection.classList.remove('hidden');
                    
                    result.recommended_companies.forEach((company, index) => {
                        const delay = index * 150;
                        const card = document.createElement('div');
                        card.className = 'company-card';
                        card.style.opacity = '0';
                        card.style.transform = 'translateX(-20px)';
                        
                        card.innerHTML = `
                            <div class="company-logo">${company.logo}</div>
                            <div class="company-details">
                                <div class="company-name">${company.name}</div>
                                <div class="company-role">${company.role}</div>
                            </div>
                        `;
                        
                        companyList.appendChild(card);
                        
                        // Trigger animation
                        setTimeout(() => {
                            card.style.transition = 'opacity 0.4s ease, transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
                            card.style.opacity = '1';
                            card.style.transform = 'translateX(0)';
                        }, 50 + delay);
                    });
                }, 800); // Wait for score animation
            }
            
        } else {
            alert("Error: " + result.error);
        }
        
    } catch (error) {
        console.error("API Error:", error);
        alert("Failed to connect to the backend API. Make sure the Flask server is running.");
    } finally {
        // Reset loading state
        btn.classList.remove('loading');
        btn.disabled = false;
    }
});

// Helper function to animate numbers
function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.innerHTML = Math.floor(progress * (end - start) + start);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}
