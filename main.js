const couleursJson = [
  {
    name: "linkedin",
    color: "#006699",
  },
  {
    name: "ikea",
    color: "#ffda1a",
  },
  {
    name: "redbull",
    color: "#e21b4d",
  },
  {
    name: "teams",
    color: "#7b83eb",
  },
  {
    name: "carrefour",
    color: "#004e9f",
  },
  {
    name: "chatgpt",
    color: "#10a37f",
  },
  {
    name: "coca-cola",
    color: "#f40009",
  },
  {
    name: "google",
    color: "#ea4335",
  },
  {
    name: "heineken",
    color: "#048743",
  },
  {
    name: "hp",
    color: "#015294",
  },
  {
    name: "amazon",
    color: "#f3971b",
  },
  {
    name: "microsoft",
    color: "#f1511b",
  },
  {
    name: "minecraft",
    color: "#52a535",
  },
  {
    name: "netflix",
    color: "#fa0000",
  },
  {
    name: "playstation",
    color: "#de0029",
  },
  {
    name: "pokemon",
    color: "#ffcb05",
  },
  {
    name: "shell",
    color: "#cc2229",
  },
];

class RGBPicker {
  constructor(container) {
    this.container = container;

    this.inputs = {
      r: container.querySelector("#red"),
      g: container.querySelector("#green"),
      b: container.querySelector("#blue"),
    };

    this.preview = container.querySelector("#preview");
    this.display = container.querySelector("#rgb-value");

    this.onChange = null;

    Object.values(this.inputs).forEach((input) => {
      input.addEventListener("input", () => this.update());
    });

    this.update();
  }

  getValue() {
    return {
      r: Number(this.inputs.r.value),
      g: Number(this.inputs.g.value),
      b: Number(this.inputs.b.value),
    };
  }

  setValue(r, g, b) {
    this.inputs.r.value = this.clamp(r);
    this.inputs.g.value = this.clamp(g);
    this.inputs.b.value = this.clamp(b);

    this.update();
  }

  clamp(value) {
    return Math.max(0, Math.min(255, Math.round(Number(value) || 0)));
  }

  update() {
    const { r, g, b } = this.getValue();

    this.preview.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
    this.display.textContent = `rgb(${r}, ${g}, ${b})`;

    this.container.querySelector("#red-value").value = r;
    this.container.querySelector("#green-value").value = g;
    this.container.querySelector("#blue-value").value = b;

    if (this.onChange) {
      this.onChange(this.getValue());
    }
  }
}

function hexToRgb(hex) {
  hex = hex.replace("#", "");

  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((c) => c + c)
      .join("");
  }

  const value = parseInt(hex, 16);

  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

function rgbToHex(r, g, b) {
  return (
    "#" +
    [r, g, b]
      .map((c) => Math.max(0, Math.min(255, c)).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function replaceColor(svgElement, nomRecherche, nouvelleCouleur, data) {
  const entree = data.find(
    (item) => item.name.toLowerCase() === nomRecherche.toLowerCase(),
  );

  if (!entree) {
    console.warn(`Aucune couleur trouvée pour "${nomRecherche}"`);
    return;
  }

  const couleurCible = entree.color.trim().toLowerCase();
  const { r, g, b } = hexToRgb(couleurCible);
  const couleurCibleRgb = `rgb(${r}, ${g}, ${b})`;

  [svgElement, ...svgElement.querySelectorAll("*")].forEach((el) => {
    ["fill", "stroke"].forEach((attr) => {
      const attrVal = el.getAttribute(attr)?.trim().toLowerCase();
      const styleVal = el.style?.[attr]?.trim().toLowerCase();

      if (attrVal === couleurCible) {
        el.setAttribute(attr, nouvelleCouleur);
      }
      if (styleVal === couleurCible || styleVal === couleurCibleRgb) {
        el.style[attr] = nouvelleCouleur;
      }
    });
  });
}

function getRandomColor() {
  const letters = "0123456789ABCDEF";
  let color = "#";
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
}

let source;
let sourceTimestamp = 0;

async function setColor() {
  const img = document.querySelector("#svg");
  if (!img) return;

  const maintenant = Date.now();

  if (!source || maintenant - sourceTimestamp >= 300000) {
    sourceTimestamp = maintenant;

    source = fetch(img.src)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Erreur HTTP : ${response.status}`);
        }

        return {
          svgText: await response.text(),
          nom: img.alt,
          height: "150px",
        };
      })
      .catch((error) => {
        source = undefined;
        throw error;
      });
  }

  const { svgText, nom, height } = await source;

  const doc = new DOMParser().parseFromString(svgText, "image/svg+xml");

  const svgElement = doc.documentElement;

  svgElement.id = img.id;

  if (height) {
    svgElement.setAttribute("height", "150");
    svgElement.setAttribute("width", "auto");
  }

  const { r, g, b } = picker.getValue();

  replaceColor(svgElement, nom, rgbToHex(r, g, b), couleursJson);

  document.querySelector("#svg").replaceWith(svgElement);
}

const picker = new RGBPicker(document.querySelector(".rgb-picker"));
const bouton = document.querySelector("#button");
const score = document.querySelector("#score");

let logoActuel;
let estValide = false;

function getRandomLogo() {
  const choix = couleursJson.filter((item) => item !== logoActuel);
  const liste = choix.length ? choix : couleursJson;

  return liste[Math.floor(Math.random() * liste.length)];
}

function calculerScore(couleurChoisie, couleurOriginale) {
  const distance = Math.hypot(
    couleurChoisie.r - couleurOriginale.r,
    couleurChoisie.g - couleurOriginale.g,
    couleurChoisie.b - couleurOriginale.b,
  );
  const distanceMax = Math.hypot(255, 255, 255);

  return Math.round((1 - distance / distanceMax) * 100);
}

function animerScore(cible) {
  const duree = 1500;
  const debut = performance.now();

  function etape(maintenant) {
    const progression = Math.max(0, Math.min((maintenant - debut) / duree, 1));
    const ralenti = 1 - Math.pow(1 - progression, 3);

    score.textContent = `${Math.round(cible * ralenti)} %`;

    if (progression < 1) {
      requestAnimationFrame(etape);
    } else {
      bouton.disabled = false;
    }
  }

  requestAnimationFrame(etape);
}

function bloquerCurseurs(bloque) {
  Object.values(picker.inputs).forEach((input) => {
    input.disabled = bloque;
  });
}

function lancerManche() {
  logoActuel = getRandomLogo();
  estValide = false;
  source = undefined; // force le chargement du nouveau SVG

  document.querySelector("#img").innerHTML =
    `<img src='icons/${logoActuel.name}.svg' alt='${logoActuel.name}' id='svg' width='100px' onload='setColor()'/>`;

  const { r, g, b } = hexToRgb(getRandomColor());
  picker.setValue(r, g, b);

  bloquerCurseurs(false);
  score.textContent = "";
  bouton.textContent = "Valider";
}

function valider() {
  estValide = true;
  bloquerCurseurs(true);
  bouton.disabled = true;
  bouton.textContent = "Continuer";

  document
    .querySelector("#img")
    .insertAdjacentHTML(
      "beforeend",
      `<img src='icons/${logoActuel.name}.svg' alt='${logoActuel.name} original' height='150px'/>`,
    );

  animerScore(calculerScore(picker.getValue(), hexToRgb(logoActuel.color)));
}

bouton.addEventListener("click", () => {
  if (estValide) {
    lancerManche();
  } else {
    valider();
  }
});

picker.onChange = setColor;
lancerManche();
