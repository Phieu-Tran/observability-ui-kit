import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Autocomplete,
  Button,
  Kbd,
  ListBox,
  Modal,
  SearchField,
} from "@heroui/react";
import { Magnifier } from "@gravity-ui/icons";
import { builtBlocks } from "../blocks";
import { composites } from "../composites";
import { primitives } from "../registry";

interface Entry {
  id: string;
  label: string;
  hint: string;
  to: string;
}

const ENTRIES: Entry[] = [
  { id: "home", label: "Overview", hint: "Showcase", to: "/kit" },
  {
    id: "start",
    label: "Getting started",
    hint: "Showcase",
    to: "/kit/getting-started",
  },
  ...primitives.map((p) => ({
    id: `p-${p.slug}`,
    label: p.title,
    hint: p.category,
    to: `/kit/primitives/${p.slug}`,
  })),
  ...composites.map((c) => ({
    id: `c-${c.slug}`,
    label: c.name,
    hint: `Component · ${c.group}`,
    to: `/kit/composites/${c.slug}`,
  })),
  ...builtBlocks.map((b) => ({
    id: `b-${b.slug}`,
    label: b.name,
    hint: `Block · ${b.group}`,
    to: `/kit/blocks/${b.slug}`,
  })),
  ...primitives.flatMap((p) =>
    p.examples.map((e) => ({
      id: `e-${p.slug}-${e.id}`,
      label: `${p.title} › ${e.title}`,
      hint: "Example",
      to: `/kit/primitives/${p.slug}#${e.id}`,
    })),
  ),
];

/** Ctrl/Cmd+K jump-to search over every component and example. */
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const results = useMemo(() => {
    // "date picker", "DatePicker" and "date-picker" all match the same entry.
    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9›]+/g, "");
    const q = norm(query);
    const list = q
      ? ENTRIES.filter(
          (e) => norm(e.label).includes(q) || norm(e.hint).includes(q),
        )
      : ENTRIES;
    return list.slice(0, 80);
  }, [query]);

  return (
    <Modal>
      <Button
        variant="secondary"
        size="sm"
        className="w-full justify-start text-muted"
        onPress={() => setOpen(true)}
      >
        <Magnifier />
        <span className="flex-1 text-start">Search</span>
        <Kbd>
          <Kbd.Abbr keyValue="ctrl" />
          <Kbd.Content>K</Kbd.Content>
        </Kbd>
      </Button>
      <Modal.Backdrop isOpen={open} onOpenChange={setOpen}>
        <Modal.Container placement="top">
          <Modal.Dialog className="sm:max-w-xl">
            <Modal.Header>
              <Modal.Heading>Search the kit</Modal.Heading>
            </Modal.Header>
            <Modal.Body className="flex flex-col gap-3">
              {/* Autocomplete.Filter ties the field to the list: ↑/↓ move through results while typing, Enter opens one. */}
              <Autocomplete.Filter inputValue={query} onInputChange={setQuery}>
                <SearchField
                  aria-label="Search components and examples"
                  autoFocus
                >
                  <SearchField.Group>
                    <SearchField.SearchIcon />
                    <SearchField.Input placeholder="Button, Table › Sorting, Date…" />
                    <SearchField.ClearButton />
                  </SearchField.Group>
                </SearchField>
                <ListBox
                  aria-label="Results"
                  className="max-h-96 overflow-auto"
                  selectionMode="none"
                  onAction={(key) => {
                    const hit = ENTRIES.find((e) => e.id === key);
                    if (hit) {
                      setOpen(false);
                      setQuery("");
                      navigate(hit.to);
                    }
                  }}
                  renderEmptyState={() => (
                    <p className="p-3 text-sm text-muted">
                      No match for “{query}”.
                    </p>
                  )}
                >
                  {results.map((e) => (
                    <ListBox.Item key={e.id} id={e.id} textValue={e.label}>
                      <div className="flex w-full items-center justify-between gap-3">
                        <span>{e.label}</span>
                        <span className="text-xs text-muted">{e.hint}</span>
                      </div>
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Autocomplete.Filter>
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
