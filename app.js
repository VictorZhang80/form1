document.addEventListener('DOMContentLoaded', () => {
    // Conditional Logic Handler
    const triggers = document.querySelectorAll('.conditional-trigger');
    
    // Store mappings of target groups
    const targetGroups = {};
    triggers.forEach(trigger => {
        const targetId = trigger.getAttribute('data-target');
        if (targetId && !targetGroups[trigger.name]) {
            targetGroups[trigger.name] = {
                yesTrigger: document.querySelector(`input[name="${trigger.name}"][value="Yes"]`),
                targetEl: document.getElementById(targetId)
            };
        }
    });

    // Add change listeners to toggle visibility
    Object.keys(targetGroups).forEach(name => {
        const radios = document.querySelectorAll(`input[name="${name}"]`);
        const targetEl = targetGroups[name].targetEl;
        
        radios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                if(e.target.value === 'Yes') {
                    targetEl.classList.add('visible');
                    // Add required attributes if needed
                    const inputs = targetEl.querySelectorAll('input, textarea');
                    inputs.forEach(i => { if(i.getAttribute('data-req')) i.required = true; });
                } else {
                    targetEl.classList.remove('visible');
                    // Remove required and clear values when hidden
                    const inputs = targetEl.querySelectorAll('input, textarea');
                    inputs.forEach(i => { 
                        i.required = false; 
                        if(i.type === 'radio' || i.type === 'checkbox') i.checked = false;
                        else i.value = '';
                    });
                }
            });
        });
    });

    // Form validation and submission
    const form = document.getElementById('authorityForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (form.checkValidity()) {
            const submitBtn = form.querySelector('.btn-submit');
            submitBtn.textContent = 'Submitting Authority...';
            submitBtn.disabled = true;
            
            // 1. Gather form data 
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());
            
            try {
                // 2. Send JSON data to backend
                const response = await fetch('/api/submit', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                
                if (response.ok) {
                    alert('Success! Form submitted and PDF record emailed. Redirecting to payment...');
                    window.location.href = 'https://buy.stripe.com/test_bJebJ27MaeeW5xG9G5fAc00';
                } else {
                    throw new Error('Failed to process submission.');
                }
            } catch (error) {
                console.error('Submission Error:', error);
                alert('Connection error. Please ensure the server is running.');
                submitBtn.textContent = 'Submit Form Authority';
                submitBtn.disabled = false;
            }
        } else {
            form.reportValidity();
        }
    });
});
