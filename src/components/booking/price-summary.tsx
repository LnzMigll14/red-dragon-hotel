import { formatPHP } from "@/lib/money";

export function PriceSummary({ pricePerNight, nights }: { pricePerNight: number; nights: number }) {
  const total = formatPHP(pricePerNight * nights, { whole: true });
  return (
    <dl className="flex flex-col gap-2.5 text-[15px]">
      <div className="flex justify-between gap-4">
        <dt className="text-stone">
          {formatPHP(pricePerNight, { whole: true })} × {nights} {nights === 1 ? "night" : "nights"}
        </dt>
        <dd>{total}</dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="text-stone">Taxes and fees</dt>
        <dd>Included</dd>
      </div>
      <div className="flex justify-between gap-4 border-t border-line pt-3 font-semibold">
        <dt>Total</dt>
        <dd>{total}</dd>
      </div>
    </dl>
  );
}
