# did this in backend/package.json

"scripts": {
    "dev": "nodemon server.js",
    "start": "node server.js"
}


# Q - why we store JWT inside a cookie ?
=> browser har API request ke saath cookie ko automatically backend par bhej deta hai, to hume baar-baar manually Authorization header add nahi karna padta.


# we are creating jwt.sign(payload, secretKey, options) with payload=token id , so that Because whenever the user sends another request, the server can identify which user the token belongs to.


jwt.sign() returns a secret key => xxxxx.yyyyy.zzzzz i.e. HEADER.PAYLOAD.SIGNATURE

# res.cookie() is an Express response method that sets a cookie using the Set-Cookie response header.
Its first argument:
"jwt_token"


is the cookie name.

Second argument:
token


is the value stored inside that cookie.

Third argument contains cookie configuration:
{
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000
}



