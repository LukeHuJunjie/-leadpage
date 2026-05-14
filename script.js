const uploadArea = document.getElementById('uploadArea');
const original = document.getElementById('original');
const converted = document.getElementById('converted');
const langpack = document.getElementById('langpack');
const prefixInput = document.getElementById('prefix');
const exportBtn = document.getElementById('exportBtn');

// 新增按钮：导出替换后的 HTML
const exportHtmlBtn = document.createElement('button');
exportHtmlBtn.textContent = "导出替换后的HTML";
document.querySelector('.sidebar').appendChild(exportHtmlBtn);

let langPackData = {};
let convertedHtml = "";

uploadArea.addEventListener('click', () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.html';
  input.onchange = e => handleFile(e.target.files[0]);
  input.click();
});

uploadArea.addEventListener('dragover', e => {
  e.preventDefault();
  uploadArea.style.background = '#e0e4f0';
});

uploadArea.addEventListener('dragleave', () => {
  uploadArea.style.background = '#fff';
});

uploadArea.addEventListener('drop', e => {
  e.preventDefault();
  uploadArea.style.background = '#fff';
  handleFile(e.dataTransfer.files[0]);
});

function handleFile(file) {
  const reader = new FileReader();
  reader.onload = e => processHTML(e.target.result);
  reader.readAsText(file);
}

function processHTML(html) {
  original.textContent = html;
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  let counter = 1;
  const prefix = prefixInput.value || 'goods.Alarm_Light_Camera_';
  langPackData = {};

  function traverse(node) {
    node.childNodes.forEach(child => {
      if (child.nodeType === 3) {
        const text = child.textContent.trim();
        if (text && !text.startsWith('{{t')) {
          const key = `${prefix}${counter++}`;
          langPackData[key] = text;
          child.textContent = `{{t('${key}')}}`;
        }
      } else if (
        child.nodeType === 1 &&
        !['SCRIPT', 'STYLE'].includes(child.nodeName) // 保留 CSS 和 JS
      ) {
        traverse(child);
      }
    });
  }

  traverse(doc.body);

  // 保留完整 HTML，包括 <head> 中的 CSS 和 JS
  convertedHtml = doc.documentElement.outerHTML;
  converted.textContent = convertedHtml;
  langpack.textContent = JSON.stringify(langPackData, null, 2);
}

// 导出语言包 JSON
exportBtn.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(langPackData, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'langPack.json';
  a.click();
});

// 导出替换后的 HTML
exportHtmlBtn.addEventListener('click', () => {
  if (!convertedHtml) return;
  const blob = new Blob([convertedHtml], { type: 'text/html' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'output.html';
  a.click();
});
