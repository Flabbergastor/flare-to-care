export interface FodmapEntry {
  id: string
  name: string
  triggers: string[]
  category: "Fructan" | "Lactose" | "Polyol" | "GOS" | "Fructose" | "Emulsifier" | "IBD Trigger"
  substitute: string
  ratioMultiplier: number
  replacementUnit: string | null
  culinaryNote: string
}

export const DEFAULT_TRIGGER_BLOCKLIST: string[] = [
  "carrageenan",
  "maltodextrin",
  "xanthan gum",
  "guar gum",
  "polysorbate 80",
  "carboxymethylcellulose",
  "whey",
  "inulin",
  "chicory root",
  "high fructose corn syrup",
  "sorbitol",
  "mannitol",
  "xylitol",
  "sucralose",
  "caffeine",
  "capsaicin",
  "alcohol",
]

export const FODMAP_DICTIONARY: FodmapEntry[] = [
  {
    id: "garlic",
    name: "Garlic",
    triggers: [
      "garlic cloves?",
      "cloves? of garlic",
      "minced garlic",
      "crushed garlic",
      "garlic powder",
      "garlic salt",
      "granulated garlic",
      "garlic paste",
      "fresh garlic",
      "garlic",
    ],
    category: "Fructan",
    substitute: "garlic-infused olive oil",
    ratioMultiplier: 0.5,
    replacementUnit: "tbsp",
    culinaryNote:
      "Fructans in garlic are water-soluble but not oil-soluble. Garlic-infused olive oil preserves the authentic garlic aroma and richness without causing bowel distress or bloating.",
  },
  {
    id: "onion",
    name: "Onion & Shallots",
    triggers: [
      "yellow onions?",
      "white onions?",
      "red onions?",
      "sweet onions?",
      "shallots?",
      "onion powder",
      "diced onions?",
      "chopped onions?",
      "onions?",
    ],
    category: "Fructan",
    substitute: "green tops of scallions (or pinch of asafoetida / hing)",
    ratioMultiplier: 1.0,
    replacementUnit: "cup",
    culinaryNote:
      "The dark green tops of scallions and leeks contain virtually zero fructans, whereas bulbs are very high in fructans. Asafoetida (hing) bloomed in hot oil also yields an authentic onion-garlic pungency.",
  },
  {
    id: "wheat-flour",
    name: "All-Purpose / Wheat Flour",
    triggers: [
      "all-purpose flour",
      "all purpose flour",
      "wheat flour",
      "bread flour",
      "unbleached flour",
      "plain flour",
      "pastry flour",
    ],
    category: "Fructan",
    substitute: "1:1 Gluten-Free 1-to-1 Measure Baking Flour",
    ratioMultiplier: 1.0,
    replacementUnit: null,
    culinaryNote:
      "Wheat fructans irritate gut lining during active inflammation. A high-quality gluten-free 1-to-1 blend (rice/tapioca/potato) replicates structural elasticity without fermentation triggers.",
  },
  {
    id: "heavy-cream",
    name: "Heavy Cream",
    triggers: [
      "heavy cream",
      "heavy whipping cream",
      "whipping cream",
      "double cream",
      "clotted cream",
    ],
    category: "Lactose",
    substitute: "full-fat canned coconut milk or lactose-free heavy cream",
    ratioMultiplier: 1.0,
    replacementUnit: null,
    culinaryNote:
      "Full-fat coconut cream provides identical viscosity and emulsion stability for savory reductions, soups, and desserts without lactose sensitivity triggers.",
  },
  {
    id: "cows-milk",
    name: "Cow's Milk",
    triggers: [
      "whole milk",
      "cows? milk",
      "2% milk",
      "1% milk",
      "skim milk",
      "low-fat milk",
      "milk",
    ],
    category: "Lactose",
    substitute: "lactose-free milk or unsweetened almond/oat milk",
    ratioMultiplier: 1.0,
    replacementUnit: null,
    culinaryNote:
      "Lactose enzymes (lactase) are commonly depleted during intestinal inflammation. Lactose-free cow's milk retains full dairy proteins, while almond/oat milk provides neutral hydration.",
  },
  {
    id: "butter",
    name: "Butter (Large Quantities)",
    triggers: ["unsalted butter", "salted butter", "butter"],
    category: "Lactose",
    substitute: "clarified butter (ghee) or extra virgin olive oil",
    ratioMultiplier: 0.9,
    replacementUnit: null,
    culinaryNote:
      "Clarification cooks off virtually all milk solids and lactose sugars, leaving pure butterfat (ghee) with a high smoke point that is safe for sensitive digestion.",
  },
  {
    id: "honey-agave",
    name: "Honey & Agave Nectar",
    triggers: ["raw honey", "honey", "agave nectar", "agave syrup", "agave"],
    category: "Fructose",
    substitute: "100% pure maple syrup or brown rice syrup",
    ratioMultiplier: 1.0,
    replacementUnit: null,
    culinaryNote:
      "Honey and agave contain excess free fructose exceeding glucose levels, driving osmotic fluid influx into the colon. Pure maple syrup has balanced sucrose, easily absorbed in the upper GI tract.",
  },
  {
    id: "apples-pears",
    name: "Apples & Pears",
    triggers: [
      "granny smith apples?",
      "apples?",
      "applesauce",
      "apple cider",
      "pears?",
      "bartlett pears?",
    ],
    category: "Fructose",
    substitute: "firm bananas, fresh blueberries, or sliced strawberries",
    ratioMultiplier: 1.0,
    replacementUnit: null,
    culinaryNote:
      "Apples and pears are high in both free fructose and sorbitol. Strawberries, blueberries, and unripe/firm bananas offer natural sweetness and moisture without polyols.",
  },
  {
    id: "mushrooms",
    name: "High-Polyol Mushrooms",
    triggers: [
      "cremini mushrooms?",
      "button mushrooms?",
      "portobello mushrooms?",
      "white mushrooms?",
      "shiitake mushrooms?",
      "mushrooms?",
    ],
    category: "Polyol",
    substitute: "fresh oyster mushrooms or diced zucchini",
    ratioMultiplier: 1.0,
    replacementUnit: null,
    culinaryNote:
      "Most button and cremini mushrooms are dense in mannitol (polyol sugar alcohol). Oyster mushrooms are naturally low in polyols and provide deep savory umami texture.",
  },
  {
    id: "cashews-pistachios",
    name: "Cashews & Pistachios",
    triggers: ["cashews?", "raw cashews?", "cashew butter", "pistachios?"],
    category: "GOS",
    substitute: "macadamia nuts, raw pecans, or walnuts",
    ratioMultiplier: 1.0,
    replacementUnit: null,
    culinaryNote:
      "Cashews and pistachios are high in galacto-oligosaccharides (GOS) and fructans. Macadamias, pecans, and walnuts have favorable fat profiles and negligible oligosaccharides.",
  },
  {
    id: "cauliflower",
    name: "Cauliflower",
    triggers: [
      "cauliflower florets?",
      "cauliflower rice",
      "headed? cauliflower",
      "cauliflower",
    ],
    category: "Polyol",
    substitute: "broccoli florets (heads only, no tough stalks)",
    ratioMultiplier: 1.0,
    replacementUnit: null,
    culinaryNote:
      "Cauliflower is heavily laden with polyol mannitol. In contrast, broccoli florets (heads without fibrous stalks) are low-FODMAP up to 3/4 cup per serving.",
  },
  {
    id: "beans-lentils",
    name: "Beans & Lentils",
    triggers: [
      "black beans?",
      "kidney beans?",
      "pinto beans?",
      "canned lentils?",
      "brown lentils?",
      "green lentils?",
      "cannellini beans?",
      "beans?",
      "lentils?",
    ],
    category: "GOS",
    substitute: "firm cubed pressed tofu or canned rinsed chickpeas (max 1/4 cup)",
    ratioMultiplier: 1.0,
    replacementUnit: null,
    culinaryNote:
      "Legumes contain high GOS concentrations. Thoroughly draining and rinsing canned chickpeas leaches water-soluble oligosaccharides, while firm pressed tofu eliminates fermentable sugars.",
  },
  {
    id: "soy-sauce-wheat",
    name: "Soy Sauce (Wheat-Brewed)",
    triggers: ["soy sauce", "dark soy sauce", "light soy sauce", "shoyu"],
    category: "Fructan",
    substitute: "gluten-free tamari or coconut aminos",
    ratioMultiplier: 1.0,
    replacementUnit: null,
    culinaryNote:
      "Standard commercial soy sauce is fermented with crushed wheat grain. 100% whole-soy tamari delivers authentic savory salinity and color without wheat fructans.",
  },
  {
    id: "sour-cream",
    name: "Sour Cream & Cream Cheese",
    triggers: ["sour cream", "cream cheese", "creme fraiche"],
    category: "Lactose",
    substitute: "lactose-free sour cream or thick Greek yogurt (lactose-free)",
    ratioMultiplier: 1.0,
    replacementUnit: null,
    culinaryNote:
      "Provides identical cultured lactic tang and fat emulsion for dolloping or pan sauces without intestinal lactose irritation.",
  },
  {
    id: "soft-cheese",
    name: "Ricotta & Soft Cheeses",
    triggers: ["ricotta cheese", "ricotta", "cottage cheese", "mascarpone"],
    category: "Lactose",
    substitute: "lactose-free ricotta or firm aged cheeses (Parmesan / Pecorino Romano)",
    ratioMultiplier: 1.0,
    replacementUnit: null,
    culinaryNote:
      "Soft un-aged whey cheeses retain high moisture and lactose. Naturally aged hard cheeses have virtually zero residual lactose carbohydrates through fermentation aging.",
  },
  {
    id: "hfcs",
    name: "High Fructose Corn Syrup",
    triggers: ["high fructose corn syrup", "hfcs", "corn syrup solids"],
    category: "IBD Trigger",
    substitute: "pure cane sugar, maple syrup, or dextrose",
    ratioMultiplier: 0.9,
    replacementUnit: null,
    culinaryNote:
      "High fructose corn syrup alters mucosal barrier integrity and disrupts microbial balance. Pure cane sugar or pure maple syrup is far gentler on mucosal lining.",
  },
  {
    id: "emulsifiers",
    name: "Synthetic Emulsifiers (Polysorbate 80 / Carrageenan / CMC)",
    triggers: [
      "carrageenan",
      "polysorbate 80",
      "polysorbate-80",
      "carboxymethylcellulose",
      "cellulose gum",
      "sodium carboxymethyl cellulose",
    ],
    category: "Emulsifier",
    substitute: "sunflower lecithin, arrowroot powder, or pure guar gum",
    ratioMultiplier: 1.0,
    replacementUnit: null,
    culinaryNote:
      "Clinical mucosal studies indicate carrageenan and polysorbate 80 degrade the colonic mucus barrier. Natural mechanical thickeners like arrowroot or sunflower lecithin preserve barrier function.",
  },
  {
    id: "inulin-chicory",
    name: "Inulin & Chicory Root Fiber",
    triggers: [
      "inulin",
      "chicory root",
      "chicory root extract",
      "chicory root fiber",
      "chicory inulin",
      "fructooligosaccharides?",
      "fos",
    ],
    category: "Fructan",
    substitute: "low-FODMAP acacia fiber or partially hydrolyzed guar gum (PHGG)",
    ratioMultiplier: 1.0,
    replacementUnit: null,
    culinaryNote:
      "Often added to processed bars and yogurts as prebiotic fiber, inulin rapidly ferments and triggers severe distension in IBD/IBS. Acacia fiber ferments slowly in distal colon segments.",
  },
]
