# FILM!

Киноафиша на React и NestJS. Выберите фильм, сеанс и свободные места, чтобы забронировать билеты.

[Открыть афишу](https://meticulousalex-film.nomorepartiessite.ru/) · [API фильмов](https://api.meticulousalex-film.nomorepartiessite.ru/api/afisha/films)

## Локальный запуск

Из корня проекта выполните команды с установленным Docker Compose.

```sh
cp -n .env.example .env
docker compose up -d --build
```

Откройте [localhost](http://localhost/). При первом запуске база заполнится автоматически.

## Проверки

```sh
npm ci --prefix backend
npm ci --prefix frontend
npm run lint
npm test
```
