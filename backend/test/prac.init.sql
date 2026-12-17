\getenv app_user DATABASE_USERNAME
\getenv app_password DATABASE_PASSWORD
CREATE ROLE :"app_user" LOGIN PASSWORD :'app_password';
GRANT USAGE, CREATE ON SCHEMA public TO :"app_user";
SET ROLE :"app_user";


CREATE TABLE films (
    id uuid PRIMARY KEY,
    rating double precision NOT NULL,
    director varchar NOT NULL,
    tags text[] NOT NULL,
    title varchar NOT NULL,
    about varchar NOT NULL,
    description varchar NOT NULL,
    image varchar NOT NULL,
    cover varchar NOT NULL
);

CREATE TABLE schedules (
    id uuid PRIMARY KEY,
    daytime varchar NOT NULL,
    hall varchar NOT NULL,
    rows int NOT NULL,
    seats int NOT NULL,
    price int NOT NULL,
    taken text[] NOT NULL DEFAULT '{}',
    "filmId" uuid NOT NULL REFERENCES films (id) ON DELETE CASCADE
);
