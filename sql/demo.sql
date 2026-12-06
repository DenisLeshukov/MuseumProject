-- Выполнять только в отдельной тестовой БД. Скрипт создаёт таблицы в пустой БД.
SET XACT_ABORT ON;
BEGIN TRANSACTION;
DECLARE @lockResult int;
EXEC @lockResult = sys.sp_getapplock @Resource=N'MuseumCatalogDemoSeed', @LockMode='Exclusive', @LockOwner='Transaction';
IF @lockResult < 0 THROW 51000, 'Could not lock demo database.', 1;

IF OBJECT_ID(N'dbo.[Museum]', N'U') IS NULL
    CREATE TABLE dbo.[Museum] (
        [museumId] int IDENTITY PRIMARY KEY,
        [Name] nvarchar(50) NOT NULL,
        [Address] nvarchar(50) NOT NULL,
        [Description] nvarchar(50) NOT NULL,
        [Phone] nvarchar(50) NOT NULL,
        [director] nvarchar(50) NOT NULL
    );

IF OBJECT_ID(N'dbo.[Hall]', N'U') IS NULL
    CREATE TABLE dbo.[Hall] (
        [hallId] int IDENTITY PRIMARY KEY,
        [museumId] int NOT NULL REFERENCES dbo.[Museum]([museumId]),
        [Name] nvarchar(50) NOT NULL,
        [Place] nvarchar(50) NOT NULL
    );

IF OBJECT_ID(N'dbo.[Category]', N'U') IS NULL
    CREATE TABLE dbo.[Category] (
        [categoryId] int IDENTITY PRIMARY KEY,
        [Name] nvarchar(50) NOT NULL,
        [Description] text NOT NULL
    );

IF OBJECT_ID(N'dbo.[Condition]', N'U') IS NULL
    CREATE TABLE dbo.[Condition] (
        [conditionId] int IDENTITY PRIMARY KEY,
        [Name] nvarchar(50) NOT NULL
    );

IF OBJECT_ID(N'dbo.[Exhibit]', N'U') IS NULL
    CREATE TABLE dbo.[Exhibit] (
        [exhibitId] int IDENTITY PRIMARY KEY,
        [categoryId] int NOT NULL REFERENCES dbo.[Category]([categoryId]),
        [conditionId] int NOT NULL REFERENCES dbo.[Condition]([conditionId]),
        [InventoryNumber] int NOT NULL,
        [hallId] int NOT NULL REFERENCES dbo.[Hall]([hallId]),
        [museumId] int NOT NULL REFERENCES dbo.[Museum]([museumId]),
        [Name] nvarchar(50) NOT NULL,
        [Description] nvarchar(50) NOT NULL,
        [Date] date NOT NULL,
        [DateOfFind] date NOT NULL
    );

IF OBJECT_ID(N'dbo.[Event]', N'U') IS NULL
    CREATE TABLE dbo.[Event] (
        [eventId] int IDENTITY PRIMARY KEY,
        [Name] nvarchar(50) NOT NULL,
        [Description] text NOT NULL,
        [Place] nvarchar(50) NOT NULL,
        [DateStart] date NOT NULL,
        [DateEnd] date NOT NULL,
        [museumId] int NOT NULL REFERENCES dbo.[Museum]([museumId])
    );

IF OBJECT_ID(N'dbo.[EventExhibit]', N'U') IS NULL
    CREATE TABLE dbo.[EventExhibit] (
        [eventExhibitId] int IDENTITY PRIMARY KEY,
        [eventId] int NOT NULL REFERENCES dbo.[Event]([eventId]),
        [exhibitId] int NOT NULL REFERENCES dbo.[Exhibit]([exhibitId]),
        [DateReservation] date NOT NULL,
        [Result] nvarchar(50) NOT NULL
    );

IF NOT EXISTS (SELECT 1 FROM dbo.[Museum])
   AND NOT EXISTS (SELECT 1 FROM dbo.[Hall])
   AND NOT EXISTS (SELECT 1 FROM dbo.[Category])
   AND NOT EXISTS (SELECT 1 FROM dbo.[Condition])
   AND NOT EXISTS (SELECT 1 FROM dbo.[Exhibit])
   AND NOT EXISTS (SELECT 1 FROM dbo.[Event])
   AND NOT EXISTS (SELECT 1 FROM dbo.[EventExhibit])
BEGIN
    SET IDENTITY_INSERT dbo.[Museum] ON;
    INSERT dbo.[Museum] ([museumId], [Name], [Address], [Description], [Phone], [director]) VALUES
        (1, N'Музей уральского камня', N'улица Каменная, 12', N'Самоцветы, минералы и камнерезное искусство.', N'+7 (000) 000-00-01', N'Вера Белова'),
        (2, N'Галерея конструктивизма', N'улица Мастерская, 8', N'Архитектура и графика уральского авангарда.', N'+7 (000) 000-00-02', N'Илья Миронов'),
        (3, N'Музей городской памяти', N'улица Каменная, 24', N'Город в фотографиях, картах и личных вещах.', N'+7 (000) 000-00-03', N'Анна Лукина');
    SET IDENTITY_INSERT dbo.[Museum] OFF;

    SET IDENTITY_INSERT dbo.[Category] ON;
    INSERT dbo.[Category] ([categoryId], [Name], [Description]) VALUES
        (1, N'Минералогия', N'Камни и минералы Урала.'),
        (2, N'Графика', N'Чертежи, карты и печатная графика.'),
        (3, N'Фотография', N'Архивные снимки.');
    SET IDENTITY_INSERT dbo.[Category] OFF;

    SET IDENTITY_INSERT dbo.[Condition] ON;
    INSERT dbo.[Condition] ([conditionId], [Name]) VALUES
        (1, N'Хорошее');
    SET IDENTITY_INSERT dbo.[Condition] OFF;

    SET IDENTITY_INSERT dbo.[Hall] ON;
    INSERT dbo.[Hall] ([hallId], [museumId], [Name], [Place]) VALUES
        (1, 1, N'Каменная палитра', N'Первый этаж'),
        (2, 2, N'Проектная мастерская', N'Второй этаж'),
        (3, 3, N'Городской архив', N'Первый этаж');
    SET IDENTITY_INSERT dbo.[Hall] OFF;

    SET IDENTITY_INSERT dbo.[Exhibit] ON;
    INSERT dbo.[Exhibit] ([exhibitId], [categoryId], [conditionId], [InventoryNumber], [hallId], [museumId], [Name], [Description], [Date], [DateOfFind]) VALUES
        (1, 1, 1, 101, 1, 1, N'Малахитовый срез', N'Образец с кольцевым рисунком.', N'1958-01-01', N'1957-04-15'),
        (2, 1, 1, 102, 1, 1, N'Друза горного хрусталя', N'Группа прозрачных кристаллов кварца.', N'1961-01-01', N'1960-05-21'),
        (3, 2, 1, 201, 2, 2, N'Эскиз рабочего клуба', N'Фасад здания в карандаше и туши.', N'1930-01-01', N'1987-06-07'),
        (4, 3, 1, 301, 3, 3, N'Старая набережная', N'Панорама города на серебряном отпечатке.', N'1910-01-01', N'1998-06-22');
    SET IDENTITY_INSERT dbo.[Exhibit] OFF;

    SET IDENTITY_INSERT dbo.[Event] ON;
    INSERT dbo.[Event] ([eventId], [Name], [Description], [Place], [DateStart], [DateEnd], [museumId]) VALUES
        (1, N'Цвет внутри камня', N'Рассмотрите срезы минералов и узнайте, как образуется их рисунок.', N'Зал «Каменная палитра»', N'2026-12-10', N'2026-12-16', 1),
        (2, N'Линии города', N'Выставка архитектурных эскизов.', N'Проектная мастерская', N'2026-12-12', N'2026-12-20', 2);
    SET IDENTITY_INSERT dbo.[Event] OFF;

    SET IDENTITY_INSERT dbo.[EventExhibit] ON;
    INSERT dbo.[EventExhibit] ([eventExhibitId], [eventId], [exhibitId], [DateReservation], [Result]) VALUES
        (1, 1, 1, N'2026-12-01', N'Включён'),
        (2, 1, 2, N'2026-12-01', N'Включён'),
        (3, 2, 3, N'2026-12-02', N'Включён');
    SET IDENTITY_INSERT dbo.[EventExhibit] OFF;

END;
COMMIT;
