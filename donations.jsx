{
  "name": "Donation",
  "type": "object",
  "properties": {
    "donor_name": {
      "type": "string",
      "description": "Name of the donor"
    },
    "donor_mobile": {
      "type": "string",
      "description": "Mobile number of donor"
    },
    "food_name": {
      "type": "string",
      "description": "Name of the food item"
    },
    "food_type": {
      "type": "string",
      "enum": [
        "cooked",
        "raw",
        "packaged",
        "fruits_vegetables",
        "grains",
        "dairy",
        "other"
      ],
      "description": "Type of food"
    },
    "quantity": {
      "type": "string",
      "description": "Quantity of food"
    },
    "quantity_unit": {
      "type": "string",
      "enum": [
        "kg",
        "servings",
        "plates",
        "liters",
        "pieces"
      ],
      "description": "Unit of quantity"
    },
    "address": {
      "type": "string",
      "description": "Pickup address"
    },
    "latitude": {
      "type": "number",
      "description": "Latitude coordinate"
    },
    "longitude": {
      "type": "number",
      "description": "Longitude coordinate"
    },
    "status": {
      "type": "string",
      "enum": [
        "available",
        "claimed",
        "picked_up",
        "delivered",
        "completed"
      ],
      "default": "available"
    },
    "quality_rating": {
      "type": "string",
      "enum": [
        "good",
        "better",
        "bad"
      ],
      "description": "Quality rating by receiver"
    },
    "destination_type": {
      "type": "string",
      "enum": [
        "orphanage",
        "oldage_home",
        "annadashram",
        "govt_canteen",
        "biogas_factory",
        "biowaste_plant"
      ],
      "description": "Where food is redirected"
    },
    "destination_name": {
      "type": "string",
      "description": "Name of destination facility"
    },
    "volunteer_id": {
      "type": "string",
      "description": "ID of assigned volunteer"
    },
    "receiver_id": {
      "type": "string",
      "description": "ID of receiver who claimed"
    }
  },
  "required": [
    "donor_name",
    "food_name",
    "quantity",
    "address"
  ]
}
