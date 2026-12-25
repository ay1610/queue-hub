# Sign up

## Sub-features

- Creates a Member and signs them in.
- Moves a Guest's watch list and received Recommendations to the new Member, then deletes the Guest.

## How to get to it (user POV)

- `/sign-up`, or the "Sign up" link on `/sign-in`.

## Driving it with Playwright

`drive.sh sign-up` starts as a Guest and fills "Name", "Email", "Password" and "Confirm password", then clicks "Create account". It passes when the Member has the Guest's Titles and the Guest row is gone.

## Gotchas

- Sign-up is off unless `AUTH_SIGNUP_ENABLED=true`. `launch.sh` sets it; production leaves it unset.
- Three sign-ups per 10 minutes are allowed.
- Passwords are 8 to 16 characters.
- The journey does not cover signing in to an existing Member, which discards the Guest's lists.
