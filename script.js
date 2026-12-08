const $ = selector => document.querySelector(selector);
const source = $("#source");
const result = $("#result");
const status = $("#status");
let mode = "text";

function update() {
  $("#count").textContent = source.value.length + (source.value.length === 1 ? " carácter" : " caracteres");
  $("#bits-count").textContent = result.value.replace(/\s/g, "").length + " bits";
  $("#copy").disabled = !result.value;
}

function encode(text) {
  return [...new TextEncoder().encode(text)]
    .map(byte => byte.toString(2).padStart(8, "0"))
    .join(" ");
}

function decode(binary) {
  let value = binary.trim();
  if (!value) return "";

  if (/[^01\s]/.test(value)) {
    throw Error("Usa solamente ceros, unos y espacios.");
  }

  value = value.replace(/\s/g, "");

  if (value.length % 8 !== 0) {
    throw Error("El binario debe estar dividido en grupos completos de 8 bits.");
  }

  try {
    const bytes = value.match(/.{8}/g).map(group => parseInt(group, 2));
    return new TextDecoder("utf-8", { fatal: true }).decode(new Uint8Array(bytes));
  } catch {
    throw Error("Esta combinación de bits no representa un texto válido.");
  }
}

function convert() {
  status.classList.remove("error");

  if (!source.value.trim()) {
    result.value = "";
    status.textContent = "Escribe algo primero.";
    update();
    return;
  }

  try {
    result.value = mode === "text" ? encode(source.value) : decode(source.value);
    status.textContent = "Listo. Ya tienes tu resultado.";
  } catch (error) {
    result.value = "";
    status.textContent = error.message;
    status.classList.add("error");
  }

  update();
}

function setMode(newMode) {
  mode = newMode;
  $("#text-mode").classList.toggle("active", mode === "text");
  $("#binary-mode").classList.toggle("active", mode === "binary");

  $("#source-label").textContent = mode === "text" ? "TU MENSAJE" : "TU CÓDIGO BINARIO";
  $("#result-label").textContent = mode === "text" ? "RESULTADO EN BINARIO" : "TEXTO CONVERTIDO";
  source.placeholder = mode === "text"
    ? "Escribe aquí..."
    : "Ejemplo: 01001000 01101111 01101100 01100001";
  $("#hint").textContent = mode === "text"
    ? "Puedes usar letras, números, símbolos y emojis"
    : "Escribe grupos de 8 bits usando 0 y 1";
  $("#convert").textContent = mode === "text"
    ? "Convertir a binario ↗"
    : "Convertir a texto ↗";

  status.textContent = "";
  status.classList.remove("error");
  result.value = "";
  update();
}

$("#text-mode").onclick = () => setMode("text");
$("#binary-mode").onclick = () => setMode("binary");
$("#convert").onclick = convert;

source.addEventListener("input", () => {
  status.textContent = "";
  status.classList.remove("error");
  update();
});

$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(result.value);
    status.textContent = "Resultado copiado.";
  } catch {
    result.select();
    document.execCommand("copy");
    status.textContent = "Resultado copiado.";
  }
};

$("#swap").onclick = () => {
  const previousResult = result.value;
  setMode(mode === "text" ? "binary" : "text");
  source.value = previousResult;
  convert();
  source.focus();
};

$("#clear").onclick = () => {
  source.value = "";
  result.value = "";
  status.textContent = "";
  status.classList.remove("error");
  update();
  source.focus();
};

update();