/* AI Product Description Generator — sample data & template banks.
   Everything here is example content for the demo. The generator in app.js
   combines these templates with the user's own product details. */

var PRODUCT_DATA = {
  categories: [
    { value: "home", label: "Home & Kitchen", noun: "home essential", plural: "home essentials" },
    { value: "beauty", label: "Beauty & Personal Care", noun: "beauty essential", plural: "beauty essentials" },
    { value: "electronics", label: "Electronics", noun: "gadget", plural: "gadgets" },
    { value: "fashion", label: "Fashion & Apparel", noun: "wardrobe essential", plural: "wardrobe essentials" },
    { value: "sports", label: "Sports & Outdoors", noun: "outdoor essential", plural: "outdoor essentials" },
    { value: "toys", label: "Toys & Games", noun: "play essential", plural: "play essentials" },
    { value: "food", label: "Food & Drink", noun: "pantry essential", plural: "pantry essentials" },
    { value: "health", label: "Health & Wellness", noun: "wellness essential", plural: "wellness essentials" },
    { value: "office", label: "Office & Stationery", noun: "desk essential", plural: "desk essentials" },
    { value: "pets", label: "Pet Supplies", noun: "pet essential", plural: "pet essentials" }
  ],

  tones: {
    professional: {
      label: "Professional",
      adjectives: ["reliable", "well-built", "practical"],
      shortOpeners: [
        "Meet the {name} — {a} {noun} built for everyday use.",
        "The {name} is {a} {noun} designed to do its job, every day.",
        "Practical, durable and easy to use: the {name}."
      ],
      detailedOpeners: [
        "The {name} is {a} {noun} made for {buyer}. It takes the features that matter and leaves the rest out.",
        "If you need {a} {noun} that simply works, the {name} is built around {buyer} — and around the details that make a difference.",
        "The {name} was designed with {buyer} in mind: {a} {noun} that is straightforward, dependable and ready from day one."
      ],
      persuasiveOpeners: [
        "You already know what a good {noun} should do. The {name} just does it — properly, every time.",
        "Stop settling for {a} {noun} that almost works. The {name} was built for {buyer} who expect more.",
        "Some products ask you to adapt to them. The {name} adapts to you — and to {buyer} who use it daily."
      ],
      closers: [
        "Order yours today.",
        "Add it to your cart and see the difference.",
        "Ready when you are."
      ],
      cta: "Order the {name} today."
    },
    friendly: {
      label: "Friendly",
      adjectives: ["handy", "clever", "easy to love"],
      shortOpeners: [
        "Say hello to the {name} — {a} {noun} you'll reach for every day.",
        "The {name} is the {noun} that makes the little things easier.",
        "Meet your new favourite {noun}: the {name}."
      ],
      detailedOpeners: [
        "The {name} is {a} {noun} made for {buyer} — the kind of thing you buy once and wonder how you managed without.",
        "Looking for {a} {noun} that just clicks with your day? The {name} was made for {buyer}, and it shows in every detail.",
        "Here's the {name}: {a} {noun} for {buyer} who like things simple, solid and genuinely useful."
      ],
      persuasiveOpeners: [
        "Picture this: {a} {noun} that actually makes your day easier. That's the {name} — made for {buyer} like you.",
        "Life's too short for {a} {noun} that lets you down. The {name} is here for {buyer} who want the easy option — the one that works.",
        "You know that feeling when something just works? That's the {name}. Made for {buyer}, made to be used every day."
      ],
      closers: [
        "Give it a try — your future self will thank you.",
        "Grab yours and see for yourself.",
        "Your everyday just got easier."
      ],
      cta: "Grab your {name} today."
    },
    premium: {
      label: "Premium",
      adjectives: ["refined", "considered", "beautifully made"],
      shortOpeners: [
        "The {name} — {a} {noun}, considered down to the last detail.",
        "Crafted, not churned out: the {name} is {a} {noun} for people who notice the difference.",
        "An everyday essential, elevated. The {name}."
      ],
      detailedOpeners: [
        "The {name} is {a} {noun} for {buyer} who appreciate the details. Every element has been considered — nothing added for the sake of it.",
        "Some things are made to be used. The {name} is made to be kept: {a} {noun} designed for {buyer} who choose quality once, not twice.",
        "For {buyer} who notice the difference, the {name} is {a} {noun} built to a higher standard — and built to last."
      ],
      persuasiveOpeners: [
        "You can feel the difference before you use it. The {name} is {a} {noun} made for {buyer} who buy once and buy well.",
        "Not every {noun} deserves a place in your day. The {name} earns it — made for {buyer} who expect more from the things they own.",
        "Quality you notice, every single day. The {name} was made for {buyer} who would rather own one excellent thing than three ordinary ones."
      ],
      closers: [
        "Make it yours.",
        "Own the difference.",
        "Yours, for years to come."
      ],
      cta: "Make the {name} yours."
    }
  },

  /* Feature keyword -> benefit clause. First matching rule wins. */
  benefitRules: [
    { match: /cold|hot|insulat|vacuum|temperature|chill/i, benefit: "so your drink stays exactly the temperature you want, hours later" },
    { match: /wireless charg/i, benefit: "so you can top up just by setting it down — no cables, no fuss" },
    { match: /battery|hours|charge|charging|power/i, benefit: "so it keeps going as long as you do" },
    { match: /waterproof|water.?resistant|ipx|rain|splash/i, benefit: "so rain, sweat and spills are one less thing to worry about" },
    { match: /lightweight|light |ultra.?light|grams|feather/i, benefit: "so it disappears into your bag — and your day" },
    { match: /stainless|steel|durable|scratch|drop.?proof|shatter/i, benefit: "built to take daily knocks and still look new" },
    { match: /leak.?proof|spill.?proof|leak.?free|sealed/i, benefit: "so you can toss it in your bag without a second thought" },
    { match: /noise.?cancel|anc|cancelling|decibel|\bdb\b/i, benefit: "so the world goes quiet and the sound stays yours" },
    { match: /bluetooth|pairing|wireless|wifi/i, benefit: "connects in seconds — no cables, no fuss" },
    { match: /washable|machine.?wash|easy.?clean|dishwasher/i, benefit: "so cleaning it takes seconds, not effort" },
    { match: /bpa.?free|non.?toxic|food.?grade|safe/i, benefit: "safe for everyday use, for the whole family" },
    { match: /free (engraving|shipping|gift|case|app)/i, benefit: "included at no extra cost" },
    { match: /fits|fit |cup holder|pocket.?sized|compact/i, benefit: "slides into the spaces you already use" },
    { match: /warranty|guarantee|money.?back/i, benefit: "backed by a warranty, so you can buy with confidence" },
    { match: /organic|natural|eco|recycl|sustainab/i, benefit: "a kinder choice for you — and for the planet" },
    { match: /adjustable|custom|personal/i, benefit: "so it fits the way you actually use it" },
    { match: /fast|quick|instant|seconds/i, benefit: "so you spend less time waiting and more time doing" }
  ],

  genericBenefits: [
    "designed to make everyday use that bit easier",
    "so you get the result you want, without the hassle",
    "made to be used daily — and to last"
  ],

  /* Selling-point lead-ins, rotated by seed. */
  bulletLeads: [
    "{feature} — {benefit}.",
    "{feature}, {benefit}.",
    "{feature}: {benefit}."
  ],

  /* Short benefit phrases used inside SEO titles. */
  titleBenefits: [
    "Built to Last",
    "Made for Everyday Use",
    "Quality You Can Feel",
    "Designed for {buyer}",
    "The Smarter Choice",
    "Ready When You Are"
  ],

  samples: [
    {
      name: "Aurora Smart Water Bottle",
      category: "sports",
      features: [
        "Keeps drinks cold for 24 hours",
        "1-litre, fits car cup holders",
        "Leak-proof flip cap",
        "BPA-free stainless steel",
        "Free engraving"
      ],
      buyer: "commuters and gym-goers",
      price: "$34.95"
    },
    {
      name: "Nimbus Wireless Noise-Cancelling Earbuds",
      category: "electronics",
      features: [
        "Active noise cancellation up to -35 dB",
        "36-hour battery with charging case",
        "Bluetooth 5.3, instant pairing",
        "IPX5 sweat resistant",
        "Wireless charging"
      ],
      buyer: "remote workers and frequent flyers",
      price: "$79.00"
    }
  ]
};

if (typeof module !== "undefined" && module.exports) module.exports = PRODUCT_DATA;
