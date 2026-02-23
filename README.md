## описание

сервис раз в час забирает тарифы коробов по api wildberries и кладет их в postgres актуальные тарифы за день уходят в несколько google таблиц на лист stocks_coefs по возрастанию коэффициента

## быстрый старт

1 склонировать репозиторий и перейти в папку проекта
2 создать файл env из env example и вписать
   wb api token
   ids google таблиц через запятую
   при желании cron расписание
3 положить json с ключом сервисного аккаунта google в config google credentials json
4 запустить

   docker compose up --build

поднимется контейнер db с postgres и контейнер app с нодой

## что внутри

- src index js вход миграции планировщик
- src scheduler js cron цикл wb postgres google sheets
- src services wbTariffsService js запрос tariffs box и сохранение
- src services googleSheetsService js выгрузка тарифов в stocks_coefs
- src db migrations 20260223_create_tariffs_table js схема tariffs_box

структуру ответа api wb при необходимости править в mapWbTariffItem
