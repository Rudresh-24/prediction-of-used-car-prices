import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { dataset, selectedModel } from "@/lib/predict";

const description =
  "Estimate the resale price of a used car with a machine learning model trained on the CarDekho dataset.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Used Car Price Prediction" },
      { name: "description", content: description },
      { property: "og:title", content: "Used Car Price Prediction" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const steps = [
  {
    title: "1. Enter car details",
    text: "Car name, year, kilometres driven, fuel, seller type, transmission and previous owners.",
  },
  {
    title: "2. Model predicts",
    text: "Linear Regression and Lasso Regression are trained with Scikit-learn; the better one is used.",
  },
  {
    title: "3. See the price",
    text: "The estimated selling price is shown in Indian Rupees with the model name.",
  },
];

function Index() {
  return (
    <SiteLayout>
      <section className="max-w-2xl">
        <p className="text-sm font-medium text-primary">Machine Learning Mini Project</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-primary sm:text-4xl">
          Used Car Price Prediction
        </h1>
        <p className="mt-4 text-muted-foreground">
          This website estimates the selling price of a used car in India. The model was trained
          on {dataset.rowsClean.toLocaleString("en-IN")} cleaned listings from the Kaggle CarDekho
          dataset, and the current model in use is {selectedModel}.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link to="/predict">Predict Car Price</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/evaluation">View Model Evaluation</Link>
          </Button>
        </div>
      </section>

      <section className="mt-12 grid gap-4 sm:grid-cols-3">
        {steps.map((step) => (
          <div key={step.title} className="rounded-lg border border-border p-5">
            <h2 className="font-semibold text-primary">{step.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{step.text}</p>
          </div>
        ))}
      </section>
    </SiteLayout>
  );
}
