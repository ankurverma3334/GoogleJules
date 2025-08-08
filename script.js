function openTab(tabName) {
    var i, tabcontent, tablinks;
    tabcontent = document.getElementsByClassName("tab-content");
    for (i = 0; i < tabcontent.length; i++) {
        tabcontent[i].style.display = "none";
    }
    tablinks = document.getElementsByClassName("tab-button");
    for (i = 0; i < tablinks.length; i++) {
        tablinks[i].className = tablinks[i].className.replace(" active", "");
    }
    document.getElementById(tabName).style.display = "block";
    event.currentTarget.className += " active";
}

function openConfiguration() {
    document.getElementById('configure-modal').style.display = 'block';
}

function closeConfiguration() {
    document.getElementById('configure-modal').style.display = 'none';
}

function saveConfiguration() {
    const apiKey = document.getElementById('api-key').value;
    // For now, we'll just store it in local storage.
    // In a real application, this should be handled more securely.
    localStorage.setItem('llmApiKey', apiKey);
    closeConfiguration();
    alert('Configuration saved!');
}

window.onclick = function(event) {
    const modal = document.getElementById('configure-modal');
    if (event.target == modal) {
        modal.style.display = "none";
    }
}

document.addEventListener('DOMContentLoaded', (event) => {
    // Set the default tab
    document.getElementById('summarization').style.display = 'block';

    const checkButton = document.querySelector('.check-button');
    checkButton.addEventListener('click', checkSummarization);

    const fileUpload = document.getElementById('file-upload');
    fileUpload.addEventListener('change', handleFileUpload);
});

function handleFileUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('summary-text').value = e.target.result;
        };
        reader.readAsText(file);
    }
}

async function checkSummarization() {
    const text = document.getElementById('summary-text').value;
    const apiKey = localStorage.getItem('llmApiKey');
    const reportContent = document.querySelector('.report-content');

    if (!text) {
        reportContent.innerHTML = '<p style="color: red;">Please enter some text or upload a file.</p>';
        return;
    }

    if (!apiKey) {
        reportContent.innerHTML = '<p style="color: red;">Please configure your API key.</p>';
        return;
    }

    reportContent.innerHTML = '<p>Checking summarization...</p>';

    try {
        const response = await fetch('http://127.0.0.1:5000/check-summarization', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text, apiKey }),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const report = await response.json();
        displayReport(report);
    } catch (error) {
        reportContent.innerHTML = `<p style="color: red;">An error occurred: ${error.message}</p>`;
    }
}

function displayReport(report) {
    const reportContent = document.querySelector('.report-content');
    let html = `
        <p><strong>Summary Score:</strong> ${report.summary_score}</p>
        <p><strong>Original Length:</strong> ${report.original_length} words</p>
        <p><strong>Summary Length:</strong> ${report.summary_length} words</p>
    `;
    if (report.suggestions && report.suggestions.length > 0) {
        html += '<p><strong>Suggestions:</strong></p><ul>';
        report.suggestions.forEach(suggestion => {
            html += `<li>${suggestion}</li>`;
        });
        html += '</ul>';
    }
    reportContent.innerHTML = html;
}
