// Lead-acid battery catalogue organized by plate count from 11 plates upwards (prices in GH₵).
const PRODUCTS = [
  { id: 1, name: "12V 100Ah Deep-Cycle AGM", category: "17 Plates", price: 2195,image:"images/img1.jpg", hue: 152, featured: true, description: "17-plate sealed AGM battery for inverters, solar storage, and deep-cycle loads." },
  { id: 2, name: "12V 200Ah Tubular Lead-Acid", category: "21+ Plates", price: 3445,image:"images/img2.jpg", hue: 202, featured: true, description: "High-plate tubular lead-acid battery built for deep daily discharge and backup." },
  { id: 3, name: "12V 75Ah Automotive Starter", category: "13 Plates", price: 1365,image:"images/img3.jpg", hue: 210, featured: true, description: "13-plate starter battery with high cold-cranking amps for daily vehicle starts." },
  { id: 4, name: "12V 95Ah Start-Stop AGM", category: "15 Plates", price: 1960,image:"images/img4.jpg", hue: 196, featured: false, description: "15-plate AGM battery with rapid charge acceptance for start-stop vehicles." },
  { id: 5, name: "6V 220Ah Golf & Utility Bank", category: "17 Plates", price: 1840,image:"images/img5.jpg", hue: 145, featured: false, description: "17-plate flooded 6V battery for utility carts, lifts, and series banks." },
  { id: 6, name: "12V 120Ah Gel Deep-Cycle", category: "19 Plates", price: 2730, image:"images/img6.jpg", hue: 160, featured: true, description: "19-plate gel deep-cycle battery engineered for heat tolerance and long cycle life." },
  { id: 7, name: "12V 110Ah Dual-Purpose Marine", category: "15 Plates", price: 2080, image:"images/img7.jpg", hue: 205, featured: false, description: "15-plate dual-purpose battery for engine starting plus steady onboard power." },
  { id: 8, name: "12V 140Ah Marine House AGM", category: "19 Plates", price: 2910, image:"images/img8.jpg", hue: 198, featured: false, description: "19-plate spill-proof AGM house battery for boats, RVs, and camper setups." },
  { id: 9, name: "24V 200Ah Forklift Traction Cell", category: "21+ Plates", price: 5465, image:"images/img9.jpg", hue: 142, featured: false, description: "Heavy 21+ plate traction lead-acid block for forklifts and industrial work." },
  { id: 10, name: "12V 18Ah UPS Standby Battery", category: "11 Plates", price: 525, image:"images/img10.jpg", hue: 208, featured: false, description: "11-plate compact VRLA standby battery for UPS units, alarms, and backup panels." },
  { id: 11, name: "Heavy-Duty Lead Terminal Clamps", category: "Accessories & Care", price: 215,image:"images/img11.jpg", hue: 150, featured: false, description: "Corrosion-resistant cast alloy clamps for multi-plate lead-acid batteries." },
  { id: 12, name: "12V Smart Lead-Acid Charger", category: "Accessories & Care", price: 810,image:"images/img12.jpg", hue: 200, featured: false, description: "Multi-stage charger with desulphation and float mode for AGM, Gel, and Wet cells." },
  { id: 13, name: "Ventilated Battery Box (Group 27)", category: "Accessories & Care", price: 430, image:"images/img13.jpg", hue: 148, featured: false, description: "Acid-resistant enclosure with hold-down strap and ventilation ports." },
  { id: 14, name: "Acid-Neutralizing Terminal Wash", category: "Accessories & Care", price: 180, image:"images/img14.jpg", hue: 162, featured: false, description: "Removes white sulphate build-up and protects battery posts from corrosion." },
  { id: 15, name: "12V 26Ah Telecom & Alarm VRLA", category: "11 Plates", price: 690, image:"images/img15.jpg", hue: 194, featured: false, description: "11-plate sealed lead-acid battery for telecom cabinets, gate motors, and alarms." },
  { id: 16, name: "12V 80Ah Sedan & SUV Flooded", category: "13 Plates", price: 1520, image:"images/img16.jpg", hue: 156, featured: false, description: "13-plate maintenance-friendly flooded starter battery for daily commuters." },
  { id: 17, name: "12V 220Ah Solar Tall Tubular", category: "21+ Plates", price: 3980, image:"images/img17.jpg", hue: 206, featured: false, description: "21+ plate tall tubular lead-acid battery with low water loss for home inverters." },
  { id: 18, name: "12V 250Ah Heavy Backup Lead-Acid", category: "21+ Plates", price: 4650, image:"images/img18.jpg", hue: 148, featured: false, description: "21+ plate high-capacity lead-acid bank for extended backup and commercial loads." },
];

const CATEGORIES = [...new Set(PRODUCTS.map(p => p.category))];

function formatPrice(n) {
  return "GH₵ " + Number(n).toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// Builds the image area for a product card, category tile, or cart thumb.
function productMedia(p) {
  const initial = p.name.charAt(0);
  if (!p.image) {
    return `<div class="placeholder" style="--h:${p.hue}" aria-hidden="true">${initial}</div>`;
  }
  return `
    <img src="${p.image}" alt="${p.name}" loading="lazy"
      onerror="this.outerHTML = '<div class=\\'placeholder\\' style=\\'--h:${p.hue}\\' aria-hidden=\\'true\\'>${initial}</div>';">`;
}

function productCard(p) {
  return `
    <article class="card">
      <div class="card-media">${productMedia(p)}</div>
      <div class="card-body">
        <p class="card-cat">${p.category}</p>
        <h3 class="card-title">${p.name}</h3>
        <p class="card-desc">${p.description}</p>
        <div class="card-foot">
          <span class="price">${formatPrice(p.price)}</span>
          <button type="button" class="btn btn-small" data-add="${p.id}">Add to cart</button>
        </div>
      </div>
    </article>`;
}