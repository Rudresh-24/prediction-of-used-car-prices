import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { dataset, results, selectedModel } from "@/lib/predict";

const description =
  "MSE and R² score of Linear Regression and Lasso Regression on the CarDekho used car dataset.";

export const Route = createFileRoute("/evaluation")({
  head: () => ({
    meta: [
      { title: "Model Evaluation | Used Car Price Prediction" },
      { name: "description", content: description },
      { property: "og:title", content: "Model Evaluation" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EvaluationPage,
});

const facts = [
  { label: "Rows in dataset", value: dataset.rowsRaw },
  { label: "Rows after cleaning", value: dataset.rowsClean },
  { label: "Training rows (80%)", value: dataset.trainRows },
  { label: "Testing rows (20%)", value: dataset.testRows },
];

function EvaluationPage() {
  return (
    <SiteLayout>
      <h1 className="text-2xl font-bold text-primary">Model Evaluation</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Both models were trained on 80% of the data and tested on the remaining 20%. Scores are
        calculated on the test data, with prices in rupees.
      </p>

      <div className="mt-8 overflow-x-auto rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Model</TableHead>
              <TableHead className="text-right">MSE</TableHead>
              <TableHead className="text-right">R² Score</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {results.map((result) => (
              <TableRow key={result.model}>
                <TableCell className="font-medium">
                  {result.model}
                  {result.model === selectedModel && (
                    <span className="ml-2 rounded bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                      Selected
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {result.mse.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                </TableCell>
                <TableCell className="text-right tabular-nums">{result.r2.toFixed(4)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <p className="mt-4 text-sm text-muted-foreground">
        <span className="font-medium text-foreground">{selectedModel}</span> has the higher R² score
        and lower MSE, so it is the model used for predictions.
      </p>

      <h2 className="mt-10 font-semibold text-primary">Dataset</h2>
      <dl className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {facts.map((fact) => (
          <div key={fact.label} className="rounded-lg border border-border p-4">
            <dt className="text-xs text-muted-foreground">{fact.label}</dt>
            <dd className="mt-1 text-lg font-semibold tabular-nums">
              {fact.value.toLocaleString("en-IN")}
            </dd>
          </div>
        ))}
      </dl>
    </SiteLayout>
  );
}
