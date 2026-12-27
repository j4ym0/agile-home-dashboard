
function getMaxOfArray(numArray) {return numArray.reduce((max, value) => Math.max(max, value), Number.NEGATIVE_INFINITY);}
function getMinOrZeroOfArray(numArray) {return numArray.reduce((min, value) => Math.min(min, value), 0);}
function roundUpToNearestTen(number) {return Math.ceil(number / 10) * 10;}
function roundDownToNearestTen(number) {return Math.floor(number / 10) * 10;}
function isDictArray(arr) {if (!Array.isArray(arr)) {return false;}return arr.every(item => typeof item === 'object' && item !== null && !Array.isArray(item));}
function isNumber(value) {return typeof value === 'number' && !isNaN(value);}
function formatTime(number) {return number < 10 ? '0' + number : number;}
async function waitForFocus() {if (document.hasFocus()) return; await new Promise(resolve => {const handler = () => {window.removeEventListener('focus', handler); resolve();}; window.addEventListener('focus', handler);});}
function addSpin(e){
    e.dataset.text = e.innerText; // Store original text
    e.innerHTML = '<div class="spin"></div>';
    e.disabled = true;
}
function removeSpin(e){
    if(e.dataset.ajaxUpdate === 'true') {return;}
    e.innerText = e.dataset.text; // Restore original text
    e.disabled = false;
}
function showNotification(m) {
    const c = document.getElementById('notification-container'); 
    const n = document.createElement('div');
    n.className = 'notification';
    n.innerHTML = m;
    c.appendChild(n);
    setTimeout(() => {
        n.classList.add('hide');
        setTimeout(() => {
            c.removeChild(n);
        }, 500);
    }, 12000);
}
function createActiveTimerEvent(callback, interval = 10000) {
    let lastExecution = 0;
    let rafId = null;
    let isActive = true;
    
    const checkAndExecute = (timestamp) => {
        if (!isActive) {
            rafId = null;
            return;
        }
        
        if (timestamp - lastExecution >= interval) {
            lastExecution = timestamp;
            try {
                callback();
            } catch (error) {
                console.error('Callback error:', error);
            }
        }
        
        rafId = requestAnimationFrame(checkAndExecute);
    };
    
    const start = () => {
        if (!rafId && isActive) {
            lastExecution = performance.now();
            rafId = requestAnimationFrame(checkAndExecute);
        }
    };
    
    const stop = () => {
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    };
    
    const handleVisibilityChange = () => {
        isActive = document.visibilityState === 'visible';
        if (isActive) {
            start();
        } else {
            stop();
        }
    };
    
    // Set up listeners
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', () => { isActive = true; start(); });
    window.addEventListener('blur', () => { isActive = false; stop(); });
    
    // Start initially
    start();
    
    return { stop: () => { stop(); isActive = false; } };
}
async function updateElements(endpoint){
    try {
        const response = await fetch(endpoint, {
            method: 'GET'
        });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const result = await response.json();
        Object.entries(result).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (!element) return;
            switch (element.dataset.update) {
                case "value":
                    element.value = value;
                    break;
                case "html":
                    element.innerHTML = value;
                    break;
                case "class":
                    element.className  = value;
                    break;
                case "value":
                    element.value = value;
                    break;
                default:
                    switch (element.tagName) {
                        case "INPUT":
                            element.value = value;
                            break;
                        default:
                            element.innerHTML = value;
                    }
            }
        });   
        // new way to update
        if (Array.isArray(result.actions)) {
            for (const action of result.actions) {
                const element = document.getElementById(action.element_id);
                if (!element) {
                    console.warn('Element not found:', action.element_id);
                    continue;
                }
                switch (action.update) {
                    case "value":
                        element.value = action.value;
                        break;
                    case "innerhtml":
                        element.innerHTML = action.value;
                        break;
                    case "class":
                        element.className = action.value;
                        break;
                    case "disabled":
                        element.disabled = (action.value === true || action.value === "true" ||
                                            action.value === 1 || action.value === "1");
                        break;
                    default:
                        if (element.tagName === "INPUT") {
                            element.value = action.value;
                        } else {
                            element.innerHTML = action.value;
                        }
                }
            }
        }
        showNotification(result.message || 'Updated');    } catch (error) {
        showNotification(`Error: ${error.message}`);
        console.error('Update error:', error);
    }
}

document.addEventListener('submit', async (e) => {
    const aE = document.activeElement;
    if (!e.target.dataset.endpoint) return;
    e.preventDefault(); // Prevent default form submission
  
    const form = e.target;
    form.querySelectorAll('[type="submit"]').forEach(e => {
        addSpin(e);
    });
    const formData = new FormData(e.target);
    formData.append('submit_type', aE.value); // Append submit type if exists
    const endpoint = `${form.dataset.endpoint}/${form.id}`; // Get endpoint from data attribute
  
    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            body: formData
            // For JSON: 
            // headers: { 'Content-Type': 'application/json' },
            // body: JSON.stringify(Object.fromEntries(formData))
        });

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    
        const result = await response.json();
        showNotification(result.message || 'Success!');

        if (form.hasAttribute('data-update')){
            updateElements(form.dataset.update)
        }
    
    } catch (error) {
        showNotification(`Error: ${error.message}`);
        console.error('Submission error:', error);
    }
    form.querySelectorAll('[type="submit"]').forEach(e => {
        removeSpin(e);
    });
});
document.querySelectorAll('.update-btn').forEach(button => {
    button.addEventListener('click', async (e) => {
        if (!e.target.dataset.endpoint) return;
        e.preventDefault(); // Prevent default form submission
        addSpin(e.target);

        const endpoint = `${e.target.dataset.endpoint}/${e.target.id}`; // Get endpoint from data attribute
        await updateElements(endpoint);
        removeSpin(e.target);
    });
});
document.querySelectorAll('.settings-toggle').forEach(button => {
    button.addEventListener('change', async (e) => {
        if (!e.target.dataset.endpoint) return;
        e.preventDefault(); // Prevent default form submission
        e.target.disabled = true; // Disable to prevent multiple clicks
        const endpoint = `${e.target.dataset.endpoint}`; // Get endpoint from data attribute
        try {
            // Create form data to submit
            const formData = new FormData();

            // Append fields
            formData.append('name', e.target.dataset.setting);
            formData.append('value', e.target.checked);

            const response = await fetch(endpoint, {
                method: 'POST',
                body: formData
            });

            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
            const result = await response.json();
            showNotification(result.message || 'Success!');
        
            if (button.hasAttribute('data-update')){
                updateElements(button.dataset.update)
            }
    
        } catch (error) {
            e.target.checked = !e.target.checked;
            showNotification(`Error: ${error.message}`);
            console.error('Submission error:', error);
        }
        e.target.disabled = false; // Re-enable the checkbox
    });
});
document.addEventListener('DOMContentLoaded', async function() {
    // check if status bar is avalable
    if (document.getElementById('settings_status_bar')){
        createActiveTimerEvent(async () => {await update_current_consumption()}, 10000);
    }
});
async function update_current_consumption(){
    e = document.getElementById('settings_status_bar');
    if (e){
        const response = await fetch('/api/get/settings_status_bar');
        if (!response.ok) {
            showNotification(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();

        e = document.getElementById('octopus_api_status');
        if (e && "octopus_api_status" in data){
            e.className = data.octopus_api_status;
        }
        e = document.getElementById('tuya_api_status');
        if (e && "tuya_api_status" in data){
            e.className = data.tuya_api_status;
        }
        e = document.getElementById('tuya_api_calls');
        if (e && "tuya_api_calls" in data){
            e.innerHTML = data.tuya_api_calls;
        }
        e = document.getElementById('data_butler_status');
        if (e && "data_butler_status" in data){
            e.className = data.data_butler_status;
        }
        e = document.getElementById('data_butler_job');
        if (e && "data_butler_job" in data){
            e.innerHTML = data.data_butler_job;
        }
        e = document.getElementById('settings_octopus_fetch_all_usage');
        if (e && "fetch_all_data" in data){
            e.disabled = String(data.fetch_all_data) !== '0';
            if (e.disabled){
                e.innerHTML = 'Fetching data...';
            }else{
                e.innerHTML = 'Fetch All Usage Data';
            }
        }
        createActiveTimerEvent(async () => {await update_current_consumption()}, 30000);
    }
}