import { Link } from "react-router";
import { LEGAL_DOCUMENTS } from "../../legal/documents";

  label: string;
  description: string;
};

  return (
    <div className="flex items-start justify-between gap-5 py-4">
      <div className="min-w-0">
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
            >
            </Link>
          ))}
        </div>
    </div>
  );
}
