import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatRupees, options, predictPrice, selectedModel, yearRange } from "@/lib/predict";

const description =
  "Enter the details of a used car to get an estimated selling price in Indian Rupees.";

export const Route = createFileRoute("/predict")({
  head: () => ({
    meta: [
      { title: "Predict Car Price | Used Car Price Prediction" },
      { name: "description", content: description },
      { property: "og:title", content: "Predict Car Price" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PredictPage,
});

type Field = "car_name" | "fuel" | "seller_type" | "transmission" | "owner";

const selectFields: { name: Field; label: string; placeholder: string }[] = [
  { name: "car_name", label: "Car name", placeholder: "Select a car" },
  { name: "fuel", label: "Fuel type", placeholder: "Select fuel type" },
  { name: "seller_type", label: "Seller type", placeholder: "Select seller type" },
  { name: "transmission", label: "Transmission", placeholder: "Select transmission" },
  { name: "owner", label: "Number of previous owners", placeholder: "Select owner" },
];

const emptySelects: Record<Field, string> = {
  car_name: "",
  fuel: "",
  seller_type: "",
  transmission: "",
  owner: "",
};

function PredictPage() {
  const [selects, setSelects] = useState(emptySelects);
  const [year, setYear] = useState("");
  const [km, setKm] = useState("");
  const [error, setError] = useState("");
  const [price, setPrice] = useState<number | null>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setPrice(null);

    const yearNumber = Number(year);
    const kmNumber = Number(km);
    const missing = selectFields.find((field) => selects[field.name] === "");

    if (missing) {
      setError(`Please choose: ${missing.label.toLowerCase()}.`);
      return;
    }
    if (!Number.isInteger(yearNumber) || yearNumber < yearRange.yearMin || yearNumber > yearRange.yearMax) {
      setError(`Manufacturing year must be between ${yearRange.yearMin} and ${yearRange.yearMax}.`);
      return;
    }
    if (km === "" || !Number.isFinite(kmNumber) || kmNumber < 0 || kmNumber > 1000000) {
      setError("Kilometres driven must be between 0 and 10,00,000.");
      return;
    }

    setError("");
    setPrice(predictPrice({ ...selects, year: yearNumber, km_driven: kmNumber }));
  }

  return (
    <SiteLayout>
      <h1 className="text-2xl font-bold text-primary">Predict Car Price</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Fill in the car details and press the button to get the estimated selling price.
      </p>

      <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <form onSubmit={handleSubmit} className="rounded-lg border border-border p-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            {selectFields.slice(0, 1).map((field) => (
              <SelectField
                key={field.name}
                {...field}
                className="sm:col-span-2"
                value={selects[field.name]}
                onChange={(value) => setSelects({ ...selects, [field.name]: value })}
              />
            ))}

            <div className="grid gap-2">
              <Label htmlFor="year">Manufacturing year</Label>
              <Input
                id="year"
                type="number"
                inputMode="numeric"
                placeholder="e.g. 2015"
                min={yearRange.yearMin}
                max={yearRange.yearMax}
                value={year}
                onChange={(event) => setYear(event.target.value)}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="km">Kilometres driven</Label>
              <Input
                id="km"
                type="number"
                inputMode="numeric"
                placeholder="e.g. 50000"
                min={0}
                value={km}
                onChange={(event) => setKm(event.target.value)}
              />
            </div>

            {selectFields.slice(1).map((field) => (
              <SelectField
                key={field.name}
                {...field}
                value={selects[field.name]}
                onChange={(value) => setSelects({ ...selects, [field.name]: value })}
              />
            ))}
          </div>

          {error !== "" && (
            <p role="alert" className="mt-4 text-sm text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" className="mt-6 w-full sm:w-auto">
            Predict Price
          </Button>
        </form>

        <section
          aria-live="polite"
          className="h-fit rounded-lg border border-border bg-secondary p-5"
        >
          <h2 className="font-semibold text-primary">Prediction Result</h2>
          {price === null ? (
            <p className="mt-3 text-sm text-muted-foreground">
              The estimated price will appear here.
            </p>
          ) : (
            <>
              <p className="mt-3 text-sm text-muted-foreground">Estimated selling price</p>
              <p data-testid="predicted-price" className="mt-1 text-3xl font-bold text-primary">
                {formatRupees(price)}
              </p>
              <p className="mt-4 text-sm text-muted-foreground">
                Model used: <span className="font-medium text-foreground">{selectedModel}</span>
              </p>
            </>
          )}
        </section>
      </div>
    </SiteLayout>
  );
}

function SelectField(props: {
  name: Field;
  label: string;
  placeholder: string;
  value: string;
  className?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className={`grid gap-2 ${props.className ?? ""}`}>
      <Label htmlFor={props.name}>{props.label}</Label>
      <Select value={props.value} onValueChange={props.onChange}>
        <SelectTrigger id={props.name} className="w-full">
          <SelectValue placeholder={props.placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options[props.name].map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
