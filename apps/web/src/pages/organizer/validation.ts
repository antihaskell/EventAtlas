import { z } from "zod";

const limited = (max: number) =>
  z.string().trim().max(max, `Максимум ${max} символов`);
const date = z
  .string()
  .refine(
    (value) => !value || Number.isFinite(Date.parse(value)),
    "Введите дату и время"
  );
const coordinate = (limit: number) =>
  z
    .string()
    .refine(
      (value) =>
        !value ||
        (Number.isFinite(Number(value)) && Math.abs(Number(value)) <= limit),
      `Допустимо от −${limit} до ${limit}`
    );

export function validateEvent(fields: FormData, publish: boolean) {
  const schema = z
    .object({
      title: limited(200),
      description: limited(10000),
      place: limited(200),
      address: limited(500),
      category: z.string(),
      city: z.string(),
      starts: date,
      ends: date,
      lon: coordinate(180),
      lat: coordinate(90),
      capacity: z
        .string()
        .refine(
          (value) =>
            !value ||
            (Number.isInteger(Number(value)) &&
              Number(value) >= 1 &&
              Number(value) <= 2147483647),
          "Введите целое положительное количество мест"
        ),
    })
    .superRefine((data, ctx) => {
      const issue = (field: keyof typeof data, message: string) =>
        ctx.addIssue({ code: "custom", path: [field], message });
      if (publish) {
        const required = {
          title: "Введите название",
          description: "Добавьте описание",
          category: "Выберите категорию",
          city: "Выберите город",
          place: "Введите название площадки",
          address: "Введите адрес",
          starts: "Выберите начало",
          ends: "Выберите окончание",
        } as const;
        for (const field of Object.keys(required) as (keyof typeof required)[])
          if (!data[field]) issue(field, required[field]);
        if (Date.parse(data.starts) <= Date.now())
          issue("starts", "Начало должно быть в будущем");
      }
      if (Date.parse(data.ends) <= Date.parse(data.starts))
        issue("ends", "Окончание должно быть позже начала");
      if ((publish || data.lon || data.lat) && (!data.lon || !data.lat))
        issue(
          !data.lon ? "lon" : "lat",
          "Отметьте место на карте или заполните обе координаты"
        );
    });
  return schema.safeParse(Object.fromEntries(fields));
}
