{
    "name": "Facility",
    "type": "object",
    "properties": {
        "name": {
            "type": "string",
            "description": "Facility name"
        },
        "type": {
            "type": "string",
            "enum": [
                "orphanage",
                "oldage_home",
                "annadashram",
                "govt_canteen",
                "biogas_factory",
                "biowaste_plant"
            ],
            "description": "Type of facility"
        },
        "address": {
            "type": "string",
            "description": "Facility address"
        },
        "latitude": {
            "type": "number"
        },
        "longitude": {
            "type": "number"
        },
        "contact": {
            "type": "string",
            "description": "Contact number"
        },
        "capacity": {
            "type": "string",
            "description": "Daily capacity"
        }
    },
    "required": [
        "name",
        "type",
        "address"
    ]
}
