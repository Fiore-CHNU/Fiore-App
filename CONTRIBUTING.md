# Правила роботи з репозиторієм Fiore-App

Домовленості команди для фронтенду. Ті самі правила діють у бекенд-репозиторії `Fiore-CHNU/Fiore`.

## Гілки: GitHub Flow

- `main` завжди готовий до релізу. Напряму в нього ніхто не пушить.
- Кожна зміна починається з актуального `main` у короткій гілці й повертається через Pull Request.
- Назва гілки містить ключ задачі Jira, щоб Jira показувала гілку, коміти й PR у розділі Development:

| Тип | Шаблон | Приклад |
|---|---|---|
| Функціональність | `feature/EAN-<n>-<опис>` | `feature/EAN-384-slot-picker` |
| Виправлення | `fix/EAN-<n>-<опис>` | `fix/EAN-640-cart-total` |
| CI, документація, обслуговування | `chore/EAN-<n>-<опис>` | `chore/EAN-312-git-process` |

Після злиття гілку видаляють.

## Коміти: Conventional Commits

```
<тип>(<область>): <що зроблено, у наказовому способі>

<необов’язково: чому>

Refs: EAN-<n>
```

Типи: `feat`, `fix`, `test`, `refactor`, `docs`, `ci`, `chore`, `perf`, `style`. Область — частина застосунку: `catalog`, `cart`, `checkout`, `admin`, `auth`.

Приклади:

- `feat(checkout): add delivery slot picker`
- `fix(cart): show delivery fee after quantity change`

## Pull Request

- Назва у стилі Conventional Commits з ключем Jira, наприклад `feat(admin): order queue (EAN-434)`.
- Заповнити шаблон (`.github/pull_request_template.md`): ключ Jira, що змінено, як перевірено, скріншот для змін в інтерфейсі.
- Один PR — одна історія або задача.
- `main` захищено: потрібні **щонайменше 1 схвалення** і **зелений CI** (`lint-and-build`); force push і видалення гілки заборонені.
- Рев’юер перевіряє пункти Definition of Done і залишає коментарі в PR.

## Безперервна інтеграція

`.github/workflows/ci.yml` запускається на кожен PR і на кожен push у `main`: `npm ci`, `npm run lint`, `npm run build` (перевірка типів TypeScript і збірка Vite) на Node.js з `.nvmrc`. Червоний CI блокує злиття.

Dependabot (`.github/dependabot.yml`) щотижня відкриває PR з оновленнями npm-пакетів (minor і patch одним PR) і дій GitHub Actions.

## Перед відкриттям PR

```bash
npm run lint
npm run build
```
