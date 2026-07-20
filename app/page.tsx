import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageToggle } from "@/components/language-toggle";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getDictionary, type Locale } from "@/lib/i18n";
import { listRecentAgentEvents } from "@/lib/eve-log";
import { formatDateTime } from "@/lib/utils";

interface HomeProps {
  searchParams: Promise<{ lang?: string }>;
}

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const locale: Locale = params.lang === "fr" ? "fr" : "en";
  const dict = getDictionary(locale);
  const events = await listRecentAgentEvents();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-12">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">{dict.title}</h1>
          <p className="text-muted-foreground">{dict.subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LanguageToggle locale={locale} />
        </div>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-lg font-medium">{dict.log.heading}</h2>
        {events.length === 0 ? (
          <p className="text-muted-foreground">{dict.log.empty}</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{dict.log.kind}</TableHead>
                <TableHead>{dict.log.detail}</TableHead>
                <TableHead>{dict.log.when}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {events.map((event) => (
                <TableRow key={event.id} data-cuelume-hover>
                  <TableCell>
                    <Badge variant={event.kind === "alert" ? "destructive" : "secondary"}>
                      {dict.log.kindLabel[event.kind]}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-md truncate whitespace-normal">
                    {event.reason ?? event.summary}
                  </TableCell>
                  <TableCell>{formatDateTime(event.created_at, locale)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </div>
  );
}
