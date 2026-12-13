# Conversation Export

**Project:** Django REST Framework Event Ticket Booking System\
**Export date:** 13 December 2026\
**Format:** Markdown

> Note: This export reconstructs the conversation details available in
> the current chat context. Earlier full code blocks are not available
> verbatim in the current context, so their contents are summarized
> rather than recreated or presented as an exact transcript.

## 1. Accounts API testing

The user described an Accounts app with these endpoints:

-   `POST /api/auth/register/`
-   `POST /api/auth/login/`
-   `GET /api/auth/me/`

Implementation details supplied:

-   Function-based views.
-   Custom user model.
-   JWT authentication using SimpleJWT.
-   Registration uses `RegisterSerializer` and returns HTTP 201 with a
    message and user details (`id`, `username`, `email`); invalid input
    returns HTTP 400.
-   Login authenticates using username and password. Invalid credentials
    return HTTP 401; successful login returns access and refresh tokens
    and user details.
-   Current-user endpoint is protected by `IsAuthenticated` and returns
    `id`, `username`, and `email`.

The assistant supplied a combined `accounts/test.py` test suite with 21
tests covering registration, login, JWT behavior, and authenticated
access to the current-user endpoint.

Assumptions and caveats noted:

-   The custom user model supports `username`, `email`, and
    `create_user`.
-   Duplicate-email validation depends on the model/serializer enforcing
    uniqueness.
-   The chosen test password must satisfy configured password
    validators.

The user preferred keeping tests together in one existing `test.py` file
per app.

## 2. Events API testing

The user supplied the Events app endpoints:

-   `GET /api/events/`
-   `GET /api/events/<event_id>/`
-   `POST /api/events/create/`
-   `PUT/PATCH /api/events/<event_id>/update/`
-   `DELETE /api/events/<event_id>/delete/`

The delete view uses HTTP `DELETE` (rather than `PUT`).

### Models

`Event` fields:

-   `name` --- character field, maximum length 200
-   `venue` --- character field, maximum length 255
-   `category` --- choices: `MUSIC`, `SPORTS`, `WORKSHOP`, `CONFERENCE`,
    `OTHER`
-   `description` --- text field, blank allowed
-   `date` --- datetime
-   `created_at` and `updated_at` timestamps

`TicketType` fields:

-   `event` --- foreign key to Event, related name `ticket_types`
-   `name` --- choices: `REGULAR`, `PREMIUM`, `VIP`
-   `price` --- decimal
-   `total_quantity` and `available_quantity` --- positive integers

A uniqueness constraint prevents duplicate ticket types with the same
name for one event.

### Serializer and view behavior

-   `TicketTypeSerializer` validates that price is greater than zero,
    total quantity is greater than zero, and available quantity does not
    exceed total quantity.
-   `EventSerializer` supports writable nested `ticket_types` and
    creates the event and its ticket types.
-   Event listing is public and returns upcoming events.
-   Listing supports search over name, venue, and category; date
    filtering; minimum/maximum ticket-price filters; and price sorting
    (`price_low` / `price_high`).
-   Event detail is public.
-   Create, update, and delete require an authenticated staff user.
    Non-staff users receive HTTP 403 with `"Admin access required."`.
-   The update view passes `partial=True` for PATCH.
-   Deleting an event cascades to its ticket types.

The assistant supplied a combined `events/test.py` suite with 38 tests
covering listing, detail, creation, updating, deletion, and ticket-type
validation.

### Important implementation note

The supplied `EventSerializer` did not originally include a custom
`update()` method. Writable nested serializers generally require
explicit update handling in Django REST Framework. The assistant
recommended adding one before expecting nested update tests to pass.

A simple strategy is to replace ticket types when nested ticket-type
data is provided, but this should not be used blindly if bookings
reference ticket types through a `PROTECT` foreign key. In that
situation, preserve referenced ticket types or implement a safer update
strategy.

## 3. Bookings API testing

The user supplied the Bookings app endpoints:

-   `POST /api/bookings/`
-   `GET /api/bookings/my/`
-   `POST /api/bookings/<booking_id>/cancel/`

The user requested comprehensive automated API tests using
`APITestCase`.

### Booking model

`Booking` fields:

-   `user` --- foreign key to the configured user model, related name
    `bookings`
-   `ticket_type` --- foreign key to `TicketType`, `on_delete=PROTECT`,
    related name `bookings`
-   `quantity` --- positive integer
-   `price_per_ticket` --- decimal
-   `total_price` --- decimal
-   `status` --- choices `CONFIRMED` and `CANCELLED`, default
    `CONFIRMED`
-   `booked_at` --- creation timestamp

### Booking serializer

The serializer exposes:

-   `id`
-   `ticket_type`
-   `quantity`
-   `price_per_ticket`
-   `total_price`
-   `status`
-   `booked_at`

The fields `id`, `price_per_ticket`, `total_price`, `status`, and
`booked_at` are read-only.

The quantity validator rejects values below 1 with:

`"Booking quantity must be at least 1."`

### Booking creation behavior

-   Requires authentication.
-   Validates the submitted serializer data.
-   Locks the selected ticket type inside a database transaction.
-   Rejects booking when the event date is in the past or at the current
    time, returning HTTP 400:
    -   `{"error": "Cannot book tickets for past events."}`
-   Rejects insufficient stock, returning HTTP 400:
    -   `{"error": "Not enough tickets available."}`
-   Decreases `available_quantity`.
-   Calculates the price from the database ticket type, rather than
    trusting a client-supplied price.
-   Creates the booking and returns HTTP 201 with serialized booking
    data.

### Listing the current user's bookings

-   Requires authentication.
-   Returns only bookings belonging to the authenticated user.
-   Uses related-object loading and orders results by newest booking
    first.

### Booking cancellation behavior

-   Requires authentication.
-   Looks up the booking using both its ID and the authenticated user,
    so users cannot cancel another user's booking.
-   Locks the booking and ticket type within a transaction.
-   Rejects an already-cancelled booking with HTTP 400:
    -   `{"error": "This booking is already cancelled."}`
-   Rejects cancellation once the event has started, returning HTTP 400:
    -   `{"error": "Cannot cancel booking after the event has started."}`
-   Restores the ticket quantity to available inventory.
-   Sets the booking status to `CANCELLED`.
-   Returns HTTP 200:
    -   `{"message": "Booking cancelled successfully."}`

### Test suite supplied

The assistant supplied a combined `bookings/test.py` suite with 28 test
methods.

Coverage was grouped as follows:

**Create booking --- 14 tests**

-   Successful booking
-   Correct price calculation
-   Client-supplied price tampering is ignored
-   Inventory decreases after booking
-   Booking all remaining tickets
-   Zero quantity rejected
-   Negative quantity rejected
-   Quantity greater than available stock rejected
-   Invalid ticket-type ID rejected
-   Missing ticket type rejected
-   Missing quantity rejected
-   Anonymous booking rejected
-   Booking for a past event rejected
-   VIP ticket booking

**My bookings --- 5 tests**

-   User can view their bookings
-   User sees only their own bookings
-   Empty result when user has no bookings
-   Anonymous access rejected
-   Another user sees only their own bookings

**Cancellation --- 9 tests**

-   Successful cancellation
-   Inventory restored
-   Booking status changes to `CANCELLED`
-   Repeated cancellation rejected
-   User cannot cancel another user's booking
-   Cancellation after event start rejected
-   Nonexistent booking rejected
-   Anonymous cancellation rejected
-   Cancelled booking remains visible in booking history

The test setup used:

-   `APITestCase`
-   `get_user_model()`
-   `RefreshToken` from SimpleJWT
-   `Event` and `TicketType` from `apps.events.models`
-   A future-dated Music Festival event
-   A regular ticket priced at 500, with total quantity 100 and
    available quantity 50
-   A VIP ticket priced at 1500, with total quantity 50 and available
    quantity 20
-   Two users and JWT access tokens

A helper created bookings directly in the database for tests that needed
existing bookings. Since this bypasses the booking endpoint,
cancellation tests adjusted inventory explicitly when testing inventory
restoration.

### Booking test caveats

-   The test imports indicate the likely app path is `apps.bookings`;
    the suggested command was
    `python manage.py test apps.bookings.test`.
-   The custom user model must support the fields and manager methods
    used by the test fixtures. Add any other required user fields if
    your model needs them.
-   `APITestCase` is suitable for ordinary endpoint tests, but it does
    not prove concurrent row-lock behavior. To test simultaneous
    bookings reliably, use `TransactionTestCase` with a database backend
    that supports row-level locking, such as PostgreSQL. SQLite does not
    provide equivalent `select_for_update()` behavior.
-   A useful improvement to the own-bookings test is to capture the
    created booking IDs and assert the exact returned ID, rather than
    checking only the response length and ticket type.
-   If inventory is inconsistent, cancellation could restore available
    quantity beyond `total_quantity`. It is better to maintain the
    inventory invariant in the booking/cancellation logic and
    investigate inconsistent data rather than silently hiding it.

## 4. Test execution

The test command suggested for the bookings app was:

``` bash
python manage.py test apps.bookings.test
```

Equivalent app-level commands can be used for the other apps, depending
on the Django app labels and project layout.

## 5. Conversation preference

The user asked to keep tests for each app together in a single existing
`test.py` file, rather than splitting them into multiple test modules.

## 6. Last exchange

The user asked: "export this coversation".

The assistant asked which export format was preferred and offered PDF,
Word, plain text, and Markdown.

The user selected: `md`.
