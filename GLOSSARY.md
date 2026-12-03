# Queue Hub

A personal watch list for movies and TV shows, with trending titles and recommendations between people.

## Language

### People

**Member**:
A person with their own account, signed up with an email and password.
_Avoid_: real user, real account, registered user

**Guest**:
A short-lived visitor identity created by "Try the demo", with no email or password and its own private data.
_Avoid_: anonymous user, demo user, temp user

**Shared demo account**:
The legacy single login (`demo@example.com`) that every visitor used before Guests existed; being retired.
_Avoid_: demo account, demo user

**House account**:
The built-in "Queue Hub" identity that sends sample Recommendations to Guests; nobody can sign in as it or send to it.
_Avoid_: system user, bot, Queue Hub user

### Sharing

**Recommendation**:
A title one Member suggests to another, with a short message. Only Members send and receive them, except the House account's samples to Guests.
_Avoid_: rec, suggestion, share
