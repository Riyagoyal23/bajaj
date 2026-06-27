import { useState } from "react";

const examples = [
{
title: "Simple Tree",
value: "A->B,A->C,B->D",
},
{
title: "Cycle",
value: "X->Y,Y->Z,Z->X",
},
{
title: "Duplicate",
value: "A->B,A->B,A->C",
},
{
title: "Mixed",
value:
"A->B,A->C,B->D,C->E,E->F,X->Y,Y->Z,Z->X,G->H,G->H,hello",
},
];

export default function Home() {
const [input, setInput] = useState("");
const [result, setResult] = useState(null);
const [error, setError] = useState("");
const [loading, setLoading] = useState(false);
const [showJson, setShowJson] = useState(false);

const submitHandler = async () => {
try {
setLoading(true);
setError("");
setResult(null);

  const res = await fetch(
    `${import.meta.env.VITE_API_URL}/bfhl`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        data: input
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      }),
    }
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Request failed");
  }

  setResult(data);
} catch (err) {
  setError(err.message);
} finally {
  setLoading(false);
}

};

return (
<div className="min-h-screen bg-black text-white">

  <div className="max-w-6xl mx-auto px-4 py-10">

    <div className="text-center mb-10">
      <h1 className="text-5xl font-bold text-blue-500">
        BFHL Hierarchy Analyzer
      </h1>

      <p className="text-gray-400 mt-3">
        Tree • Cycle • Duplicate Edge Detection
      </p>
    </div>

    <div className="bg-zinc-900 border border-blue-500/20 rounded-3xl p-6">

      <h2 className="text-xl font-semibold mb-4">
        Enter Node Relationships
      </h2>

      <textarea
        rows={6}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="A->B,A->C,B->D"
        className="w-full bg-black border border-zinc-700 rounded-xl p-4 outline-none focus:border-blue-500"
      />

      <div className="mt-4">
        <p className="text-sm text-gray-400 mb-2">
          Example Inputs
        </p>

        <div className="flex flex-wrap gap-2">
          {examples.map((item, index) => (
            <button
              key={index}
              onClick={() => setInput(item.value)}
              className="bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-lg text-sm"
            >
              {item.title}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={submitHandler}
        disabled={loading}
        className="mt-5 bg-gradient-to-r from-blue-700 to-blue-500 px-6 py-3 rounded-xl font-semibold"
      >
        {loading ? "Processing..." : "Analyze"}
      </button>
    </div>

    {error && (
      <div className="mt-6 bg-red-500/10 border border-red-500 text-red-300 p-4 rounded-xl">
        {error}
      </div>
    )}

    {result && (
      <>
        <div className="grid md:grid-cols-3 gap-4 mt-8">

          <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-5">
            <p className="text-gray-400 text-sm">
              Total Trees
            </p>
            <h3 className="text-3xl font-bold text-green-400">
              {result.summary.total_trees}
            </h3>
          </div>

          <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-5">
            <p className="text-gray-400 text-sm">
              Total Cycles
            </p>
            <h3 className="text-3xl font-bold text-green-400">
              {result.summary.total_cycles}
            </h3>
          </div>

          <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-5">
            <p className="text-gray-400 text-sm">
              Largest Root
            </p>
            <h3 className="text-3xl font-bold text-green-400">
              {result.summary.largest_tree_root || "-"}
            </h3>
          </div>

        </div>

        <div className="mt-8 grid gap-4">

          {result.hierarchies.map((item, index) => (
            <div
              key={index}
              className={`rounded-xl p-5 border ${
                item.has_cycle
                  ? "bg-red-500/10 border-red-500/30"
                  : "bg-green-500/10 border-green-500/30"
              }`}
            >
              <h3 className="font-bold text-lg">
                Root: {item.root}
              </h3>

              {item.depth && (
                <p className="mt-2">
                  Depth: {item.depth}
                </p>
              )}

              {item.has_cycle && (
                <p className="mt-2 text-red-400">
                  Cycle Detected
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-4 mt-8">

          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-5">
            <h3 className="font-semibold mb-3 text-red-400">
              Invalid Entries
            </h3>

            <div className="flex flex-wrap gap-2">
              {result.invalid_entries.length ? (
                result.invalid_entries.map((item, index) => (
                  <span
                    key={index}
                    className="bg-red-500/20 px-3 py-1 rounded-full"
                  >
                    {item}
                  </span>
                ))
              ) : (
                <span>None</span>
              )}
            </div>
          </div>

          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-5">
            <h3 className="font-semibold mb-3 text-yellow-400">
              Duplicate Edges
            </h3>

            <div className="flex flex-wrap gap-2">
              {result.duplicate_edges.length ? (
                result.duplicate_edges.map((item, index) => (
                  <span
                    key={index}
                    className="bg-yellow-500/20 px-3 py-1 rounded-full"
                  >
                    {item}
                  </span>
                ))
              ) : (
                <span>None</span>
              )}
            </div>
          </div>

        </div>

        <div className="mt-8">
          <button
            onClick={() => setShowJson(!showJson)}
            className="text-blue-400"
          >
            {showJson
              ? "Hide Raw Response"
              : "View Raw Response"}
          </button>

          {showJson && (
            <pre className="mt-3 bg-zinc-900 border border-blue-500/20 p-4 rounded-xl overflow-auto text-green-400 text-sm">
              {JSON.stringify(result, null, 2)}
            </pre>
          )}
        </div>
      </>
    )}

    <div className="text-center text-gray-500 mt-12 text-sm">
      Built with React, Vite, Tailwind CSS & Node.js
    </div>

  </div>
</div>

);
}