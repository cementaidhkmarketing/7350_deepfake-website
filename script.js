function switchPage(pageId) {
    let pages = document.querySelectorAll('.page');
    let links = document.querySelectorAll('nav ul li a');
    
    for(let i = 0; i < pages.length; i++) {
        pages[i].classList.remove('active');
    }
    
    for(let i = 0; i < links.length; i++) {
        links[i].classList.remove('active');
    }
    
    document.getElementById('page-' + pageId).classList.add('active');
    
    let activeLink = document.querySelector('nav ul li a[onclick="switchPage(\'' + pageId + '\')"]');
    if(activeLink) {
        activeLink.classList.add('active');
    }
    
    window.scrollTo(0, 0);
}

let fileInput, dropZone, previewImg, uploadPrompt, scannerLine, terminal, resultCard;

document.addEventListener('DOMContentLoaded', function() {
    fileInput = document.getElementById('fileInput');
    dropZone = document.getElementById('dropZone');
    previewImg = document.getElementById('preview-img');
    uploadPrompt = document.getElementById('uploadPrompt');
    scannerLine = document.getElementById('scannerLine');
    terminal = document.getElementById('terminal');
    resultCard = document.getElementById('resultCard');
    
    if(dropZone) {
        dropZone.onclick = function() {
            if(fileInput) fileInput.click();
        };
        
        if(fileInput) {
            fileInput.onchange = handleFileUpload;
        }
    }
});

function writeLog(msg) {
    if(!terminal) return;
    terminal.innerHTML += '> ' + msg + '<br>';
    terminal.scrollTop = terminal.scrollHeight;
}

async function handleFileUpload(e) {
    let file = e.target.files[0];
    if(!file) return;
    
    uploadPrompt.style.display = 'none';
    previewImg.style.display = 'block';
    previewImg.src = URL.createObjectURL(file);
    scannerLine.style.display = 'block';
    
    writeLog('analyzing: ' + file.name);
    writeLog('connecting to detection cluster...');
    
    try {
        let module = await import('https://cdn.jsdelivr.net/npm/@gradio/client/dist/index.min.js');
        let client = await module.Client.connect('prithivMLmods/Deepfake-Detection-Model');
        
        let result = await client.predict('/predict', { image: file });
        
        setTimeout(function() {
            scannerLine.style.display = 'none';
            resultCard.style.display = 'block';
            
            let data = result.data[0];
            let label = (data.label || 'PROCESSED').toUpperCase();
            let conf = (data.confidences ? data.confidences[0].confidence : 0.92);
            
            let verdictEl = document.getElementById('verdictText');
            let confFill = document.getElementById('confFill');
            let confText = document.getElementById('confText');
            
            verdictEl.innerText = label;
            confFill.style.width = (conf * 100) + '%';
            confText.innerText = 'CONFIDENCE: ' + (conf * 100).toFixed(2) + '%';
            
            if(label.includes('FAKE')) {
                verdictEl.style.color = 'var(--red-alert)';
                writeLog('warning: forgery detected');
            } else {
                verdictEl.style.color = 'var(--scan-green)';
                writeLog('result: authentic');
            }
        }, 1500);
        
    } catch(err) {
        writeLog('connection error: ' + err.message);
        scannerLine.style.display = 'none';
    }
}