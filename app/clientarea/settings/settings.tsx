import { Link } from "react-router";
import { LEGAL_DOCUMENTS } from "../../legal/documents";

  label: string;
  description: string;
};

  return (
    <div className="flex items-start justify-between gap-5 py-4">
      <div className="min-w-0">
        <p className="text-sm text-fg">{label}</p>
      </div>
        />
    </div>
  );
}

export default function Settings() {
  return (
    <div className="space-y-8">
      <PageHeader
      />

        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
          </div>
          <div className="mt-2 divide-y divide-panel-border">
            />
            />
          </div>
        </Card>

          <div className="mt-2 divide-y divide-panel-border">
            />
            />
            />
            />
          </div>
        </Card>
      </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {LEGAL_DOCUMENTS.map((doc) => (
            <Link
              key={doc.slug}
              to={`/legal/${doc.slug}`}
              className="rounded-full border border-panel-border px-4 py-2 text-xs text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg"
            >
            </Link>
          ))}
        </div>
    </div>
  );
}
