const mod26 = (n) => ((n % 26) + 26) % 26;

function textToNumbers(text) {
  return text.toUpperCase().replace(/[^A-Z]/g, '').split('').map(ch => ch.charCodeAt(0) - 65);
}

function numbersToText(nums) {
  return nums.map(n => String.fromCharCode((mod26(n)) + 65)).join('');
}

function getKeyMatrix() {
  const a = parseInt(document.getElementById('key11').value);
  const b = parseInt(document.getElementById('key12').value);
  const c = parseInt(document.getElementById('key21').value);
  const d = parseInt(document.getElementById('key22').value);
  return [[a, b], [c, d]];
}

function multiplyMatrix(vector, matrix) {
  return [
    mod26(vector[0] * matrix[0][0] + vector[1] * matrix[0][1]),
    mod26(vector[0] * matrix[1][0] + vector[1] * matrix[1][1])
  ];
}

function determinant(matrix) {
  return mod26(matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0]);
}

function modInverse(a, m = 26) {
  for (let i = 0; i < m; i++) {
    if ((a * i) % m === 1) return i;
  }
  return null;
}

function validateKey() {
  const key = getKeyMatrix();
  const det = determinant(key);
  const invDet = modInverse(det);
  const status = document.getElementById("keyStatus");

  if (invDet === null) {
    status.innerHTML = `<span class='text-red-600'>❌ Matriks tidak valid (tidak memiliki invers mod 26)</span>`;
    return false;
  } else {
    status.innerHTML = `<span class='text-green-600'>✅ Matriks valid! Determinan = ${det}, Invers = ${invDet}</span>`;
    return true;
  }
}

function useExampleKey() {
  document.getElementById("key11").value = 3;
  document.getElementById("key12").value = 3;
  document.getElementById("key21").value = 2;
  document.getElementById("key22").value = 5;
  validateKey();
}

document.querySelectorAll("input[type='number']").forEach(el => {
  el.addEventListener("input", validateKey);
});

function encryptText() {
  if (!validateKey()) {
    alert("Matriks kunci tidak valid!");
    return;
  }
  const text = document.getElementById('textInput').value;
  const key = getKeyMatrix();
  let nums = textToNumbers(text);
  if (nums.length % 2 !== 0) nums.push(23); // tambah X jika ganjil

  let encrypted = [];
  for (let i = 0; i < nums.length; i += 2) {
    let pair = [nums[i], nums[i + 1]];
    let result = multiplyMatrix(pair, key);
    encrypted.push(...result);
  }
  document.getElementById('result').value = numbersToText(encrypted);
  document.getElementById('stepsContainer').classList.add('hidden');
}

function decryptText() {
  if (!validateKey()) {
    alert("Matriks kunci tidak valid!");
    return;
  }
  const text = document.getElementById('textInput').value;
  const key = getKeyMatrix();
  const det = determinant(key);
  const invDet = modInverse(det);
  const invKey = [
    [mod26(invDet * key[1][1]), mod26(-invDet * key[0][1])],
    [mod26(-invDet * key[1][0]), mod26(invDet * key[0][0])]
  ];

  let nums = textToNumbers(text);
  let decrypted = [];
  for (let i = 0; i < nums.length; i += 2) {
    let pair = [nums[i], nums[i + 1]];
    let result = multiplyMatrix(pair, invKey);
    decrypted.push(...result);
  }
  document.getElementById('result').value = numbersToText(decrypted);
  document.getElementById('stepsContainer').classList.add('hidden');
}

function showStepsAnimated() {
  const text = document.getElementById('textInput').value;
  const key = getKeyMatrix();
  const nums = textToNumbers(text);
  const container = document.getElementById('stepsContainer');
  container.innerHTML = "";
  container.classList.remove('hidden');

  const header = document.createElement("h2");
  header.className = "font-semibold text-indigo-600 mb-2 fade-in";
  header.innerHTML = "Langkah-langkah Enkripsi:";
  container.appendChild(header);

  const info = document.createElement("p");
  info.innerHTML = `Plaintext: <b>${text.toUpperCase()}</b><br>Kunci Matriks: [[${key[0][0]}, ${key[0][1]}], [${key[1][0]}, ${key[1][1]}]]`;
  info.className = "fade-in mb-2";
  container.appendChild(info);

  const list = document.createElement("ol");
  list.className = "list-decimal ml-6 mt-2";
  container.appendChild(list);

  let delay = 300;
  for (let i = 0; i < nums.length; i += 2) {
    const pair = [nums[i], nums[i + 1] || 23];
    const result = multiplyMatrix(pair, key);
    const step = document.createElement("li");
    step.className = "opacity-0";
    step.innerHTML = `${numbersToText(pair)} → (${pair[0]}, ${pair[1]}) × Matriks = (${result[0]}, ${result[1]}) → <b>${numbersToText(result)}</b>`;

    list.appendChild(step);
    setTimeout(() => {
      step.classList.add("fade-in");
      step.classList.remove("opacity-0");
    }, delay);
    delay += 600;
  }
}

document.getElementById('themeToggle').addEventListener('click', () => {
  document.documentElement.classList.toggle('dark');
});
