chrome.action.onClicked.addListener(async (tab) => {
  chrome.tabs.captureVisibleTab(null, { format: "png" }, async (dataUrl) => {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["jsqr.min.js"]
    });

    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: scanQRCode,
      args: [dataUrl]
    });

    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: renderNotification,
      args: [result]
    });
  });
});

function scanQRCode(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height);
      if(code) {
        resolve(code.data);
      } else {
        resolve(null);
      }
    };
    img.src = dataUrl;
  });
}

function renderNotification(text) {
    console.log("Rendering notification with text:", text);
    const linkStyle = document.createElement('link');
    linkStyle.rel = 'stylesheet';
    linkStyle.href = 'qrExtensionStyle.css';
    document.head.appendChild(linkStyle);

    const div = document.createElement('div');
    div.id = 'qrDiv';
    const span = document.createElement('span');
    if(text == null) {
        div.style.background = 'red';
        span.textContent = "No QR code found.";
    } else {
        div.style.background = 'rgb(3, 88, 3)';
        span.textContent = "QR Code found: ";
        const qrLink = document.createElement('a');
        qrLink.href = text;
        qrLink.textContent = text;
        qrLink.target = "_blank";
        span.appendChild(qrLink);
    }

    const closeBtn = document.createElement('button');
    closeBtn.textContent = "×";
    closeBtn.addEventListener('click', () => div.remove());

    div.appendChild(span);
    div.appendChild(closeBtn);
    document.body.appendChild(div);
}
