// Overworld (shop) scene.
// Art is authored at 240x160 and drawn at 4x (960x640). Every sprite sheet is
// assumed to be a HORIZONTAL strip of frames: frame 0 = normal, frame 1 = yellow
// "selected" border (the shopkeeper uses frames 0-9 instead).

const OW_SCALE = 4;

// [frameWidth, frameHeight] in source pixels.
const OW_SPRITE = {
  shopkeeper: [49, 69], // 0 idle | 1-4 talking | 5-9 happy / thanks
  sold: [25, 9],
  sign: [32, 35],
  mace: [48, 17],
  sword: [41, 9],
  shield: [21, 19],
  stick: [11, 19],
  frisbee: [22, 6],
  healthPotion: [18, 21],
  expPotion: [13, 18]
};

// Canvas positions (960x640) measured from the reference screenshot.
// Items are anchored bottom-center so they sit on their shelf: { x: centerX, bottom: shelfY }.
const OW_LAYOUT = {
  shopkeeper: { x: 175, y: 185 },           // top-left of the 196x276 sprite
  sign: { x: 812, y: 488 },                 // top-left (exit sign, bottom right)
  textBox: { x: 200, y: 506, w: 565, h: 105 }, // description area on the counter
  topBig: { x: 680, bottom: 261 },          // sword / mace
  topSmall: { x: 531, bottom: 258 },        // stick / shield / frisbee
  potions: [
    { x: 545, bottom: 441 },
    { x: 631, bottom: 441 },
    { x: 716, bottom: 441 }
  ]
};

const BIG_ITEMS = ["sword", "mace"];
const SMALL_ITEMS = ["stick", "shield", "frisbee"];

// Placeholder names, prices and descriptions - edit freely.
const SHOP_ITEMS = {
  sword:        { name: "Sword",         price: 50, desc: "A sharp blade. Placeholder description." },
  mace:         { name: "Mace",          price: 60, desc: "Heavy and bonky. Placeholder description." },
  stick:        { name: "Stick",         price: 15, desc: "It's a stick. Placeholder description." },
  shield:       { name: "Shield",        price: 30, desc: "Blocks things. Placeholder description." },
  frisbee:      { name: "Frisbee",       price: 20, desc: "Throwable. Placeholder description." },
  healthPotion: { name: "Health Potion", price: 25, desc: "Restores health. Placeholder description." },
  expPotion:    { name: "Exp Potion",    price: 20, desc: "Grants experience. Placeholder description." }
};

// Equipment is bought once and shows a SOLD placard on later visits.
const ownedEquipment = new Set();
// Everything the player has bought (hook your gameplay up to this).
let inventory = [];

class Overworld {
  // imgs: { bg, shopkeeper, sign, sold, sword, mace, shield, stick, frisbee, healthPotion, expPotion }
  constructor(imgs) {
    this.imgs = imgs;
    this.stock = [];
    this.hovered = null; // index into this.stock, "sign", or null

    // Shopkeeper animation
    this.skMode = "idle"; // "idle" | "talk" | "thanks"
    this.skFrame = 0;
    this.skLast = 0;

    // Temporary message in the text box ("Thank you!", "Not enough gold!")
    this.message = "";
    this.messageUntil = 0;

    const [sw, sh] = OW_SPRITE.sign;
    this.signRect = {
      x: OW_LAYOUT.sign.x,
      y: OW_LAYOUT.sign.y,
      w: sw * OW_SCALE,
      h: sh * OW_SCALE
    };

    this.enter();
  }

  // Call every time the player arrives at the shop.
  enter() {
    this.restock();
    this.hovered = null;
    this.skMode = "idle";
    this.skFrame = 0;
    this.message = "";
  }

  // Top shelf: 1 big + 1 small item (random, preferring ones not bought yet).
  // Bottom shelf: potions.
  restock() {
    const pick = (options) => {
      const fresh = options.filter(t => !ownedEquipment.has(t));
      return random(fresh.length ? fresh : options);
    };
    const L = OW_LAYOUT;
    const defs = [
      [pick(BIG_ITEMS), L.topBig],
      [pick(SMALL_ITEMS), L.topSmall],
      ["healthPotion", L.potions[0]],
      ["expPotion", L.potions[1]],
      ["healthPotion", L.potions[2]]
    ];
    this.stock = defs.map(([type, pos]) => {
      const [pw, ph] = OW_SPRITE[type];
      const w = pw * OW_SCALE;
      const h = ph * OW_SCALE;
      return {
        type,
        pos,
        rect: { x: pos.x - w / 2, y: pos.bottom - h, w, h },
        sold: ownedEquipment.has(type)
      };
    });
  }

  // ---------- Update ----------

  update() {
    this.updateHover();
    this.updateShopkeeper();
  }

  updateHover() {
    this.hovered = null;
    if (this.hit(this.signRect)) {
      this.hovered = "sign";
      return;
    }
    for (let i = 0; i < this.stock.length; i++) {
      if (!this.stock[i].sold && this.hit(this.stock[i].rect)) {
        this.hovered = i;
        return;
      }
    }
  }

  hit(r, pad = 4) {
    return mouseX >= r.x - pad && mouseX <= r.x + r.w + pad &&
           mouseY >= r.y - pad && mouseY <= r.y + r.h + pad;
  }

  updateShopkeeper() {
    const now = millis();
    const hoveringItem = this.hovered !== null && this.hovered !== "sign";

    if (this.skMode === "thanks") {
      // Frames 5-9, then back to idle.
      if (now - this.skLast >= 140) {
        this.skLast = now;
        this.skFrame++;
        if (this.skFrame > 9) {
          this.skMode = "idle";
          this.skFrame = 0;
        }
      }
    } else if (hoveringItem) {
      // Frames 1-4 loop while an item is hovered.
      if (this.skMode !== "talk") {
        this.skMode = "talk";
        this.skFrame = 1;
        this.skLast = now;
      } else if (now - this.skLast >= 120) {
        this.skLast = now;
        this.skFrame = this.skFrame >= 4 ? 1 : this.skFrame + 1;
      }
    } else {
      this.skMode = "idle";
      this.skFrame = 0;
    }
  }

  // ---------- Input ----------

  // Returns "exit" when the sign is clicked, otherwise null.
  handleClick() {
    if (this.hovered === "sign") return "exit";
    if (this.hovered !== null) this.tryBuy(this.stock[this.hovered]);
    return null;
  }

  tryBuy(entry) {
    const info = SHOP_ITEMS[entry.type];
    if (gold < info.price) {
      this.say("Not enough gold!", 1500);
      return;
    }
    gold -= info.price;
    entry.sold = true;
    if (!entry.type.endsWith("Potion")) ownedEquipment.add(entry.type); // potions can be re-bought
    inventory.push(entry.type);
    // TODO: apply the item's effect to the character here.

    this.hovered = null;
    this.skMode = "thanks";
    this.skFrame = 5;
    this.skLast = millis();
    this.say("Thank you!", 1500);
  }

  say(text, ms) {
    this.message = text;
    this.messageUntil = millis() + ms;
  }

  // ---------- Display ----------

  drawSprite(img, key, frame, x, y) {
    const [pw, ph] = OW_SPRITE[key];
    image(img, x, y, pw * OW_SCALE, ph * OW_SCALE, frame * pw, 0, pw, ph);
  }

  display() {
    push();
    imageMode(CORNER);
    noTint();

    image(this.imgs.bg, 0, 0, 960, 640);

    // Shopkeeper
    this.drawSprite(this.imgs.shopkeeper, "shopkeeper", this.skFrame,
      OW_LAYOUT.shopkeeper.x, OW_LAYOUT.shopkeeper.y);

    // Items (frame 1 = yellow selection border) or SOLD placards
    for (let i = 0; i < this.stock.length; i++) {
      const e = this.stock[i];
      if (e.sold) {
        const [pw, ph] = OW_SPRITE.sold;
        const w = pw * OW_SCALE;
        const h = ph * OW_SCALE;
        const cx = e.rect.x + e.rect.w / 2;
        const cy = e.rect.y + e.rect.h / 2;
        this.drawSprite(this.imgs.sold, "sold", 0, cx - w / 2, cy - h / 2);
      } else {
        this.drawSprite(this.imgs[e.type], e.type, this.hovered === i ? 1 : 0,
          e.rect.x, e.rect.y);
      }
    }

    // Exit sign
    this.drawSprite(this.imgs.sign, "sign", this.hovered === "sign" ? 1 : 0,
      this.signRect.x, this.signRect.y);

    this.drawTextBox();
    pop();
  }

  drawTextBox() {
    const b = OW_LAYOUT.textBox;
    let title = "";
    let body = "";

    if (this.message && millis() < this.messageUntil) {
      body = this.message;
    } else if (this.hovered !== null && this.hovered !== "sign") {
      const info = SHOP_ITEMS[this.stock[this.hovered].type];
      title = info.name + "  -  " + info.price + " gold";
      body = info.desc;
    } else {
      body = "Welcome! Take a look around.";
    }

    noStroke();
    fill(255, 240, 200);
    textAlign(LEFT, TOP);
    textFont("monospace");
    if (title) {
      textSize(22);
      text(title, b.x, b.y);
    }
    textSize(18);
    text(body, b.x, b.y + (title ? 32 : 0), b.w, b.h - (title ? 32 : 0));
  }
}
