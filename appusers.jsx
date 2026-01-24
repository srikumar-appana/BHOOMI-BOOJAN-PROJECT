{
    "name": "AppUser",
    "type": "object",
    "properties": {
        "name": {
            "type": "string",
            "description": "User full name"
        },
        "mobile": {
            "type": "string",
            "description": "Mobile number"
        },
        "language": {
            "type": "string",
            "description": "Selected language"
        },
        "role": {
            "type": "string",
            "enum": [
                "donor",
                "volunteer",
                "receiver"
            ],
            "description": "Current active role"
        },
        "total_donations": {
            "type": "number",
            "default": 0
        },
        "total_received": {
            "type": "number",
            "default": 0
        },
        "volunteer_credits": {
            "type": "number",
            "default": 0
        }
    },
    "required": [
        "name",
        "mobile"
    ]
}
