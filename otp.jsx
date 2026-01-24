{
    "name": "OTP",
    "type": "object",
    "properties": {
        "mobile": {
            "type": "string",
            "description": "Mobile number"
        },
        "otp_code": {
            "type": "string",
            "description": "Generated OTP code"
        },
        "expires_at": {
            "type": "string",
            "format": "date-time",
            "description": "OTP expiry time"
        },
        "verified": {
            "type": "boolean",
            "default": false,
            "description": "Whether OTP was verified"
        }
    },
    "required": [
        "mobile",
        "otp_code"
    ]
}
