export const processHierarchy = (data) => {
  const user_id = "riya_01022005";
  const email_id = "riya0949.be23@chitkara.edu.in";
  const college_roll_number = "2310990949";

  const invalid_entries = [];
  const duplicate_edges = [];

  const validPattern = /^[A-Z]->[A-Z]$/;

  const seenEdges = new Set();
  const childParentMap = new Map();

  const edges = [];

  for (let entry of data) {
    entry = entry.trim();

    if (
      !validPattern.test(entry) ||
      entry[0] === entry[3]
    ) {
      invalid_entries.push(entry);
      continue;
    }

    if (seenEdges.has(entry)) {
      if (!duplicate_edges.includes(entry)) {
        duplicate_edges.push(entry);
      }
      continue;
    }

    seenEdges.add(entry);

    const parent = entry[0];
    const child = entry[3];

    if (childParentMap.has(child)) {
      continue;
    }

    childParentMap.set(child, parent);

    edges.push([parent, child]);
  }

  const nodes = new Set();

  edges.forEach(([p, c]) => {
    nodes.add(p);
    nodes.add(c);
  });

  const graph = {};
  const undirected = {};

  nodes.forEach((node) => {
    graph[node] = [];
    undirected[node] = [];
  });

  edges.forEach(([p, c]) => {
    graph[p].push(c);

    undirected[p].push(c);
    undirected[c].push(p);
  });

  const visitedComponent = new Set();

  const getComponent = (start) => {
    const component = [];
    const stack = [start];

    visitedComponent.add(start);

    while (stack.length) {
      const node = stack.pop();

      component.push(node);

      for (const neighbor of undirected[node]) {
        if (!visitedComponent.has(neighbor)) {
          visitedComponent.add(neighbor);
          stack.push(neighbor);
        }
      }
    }

    return component;
  };

  const components = [];

  for (const node of nodes) {
    if (!visitedComponent.has(node)) {
      components.push(getComponent(node));
    }
  }

  const hierarchies = [];

  let total_trees = 0;
  let total_cycles = 0;

  let largest_tree_root = "";
  let largestDepth = 0;

  const hasCycle = (node, visited, recStack) => {
    visited.add(node);
    recStack.add(node);

    for (const child of graph[node]) {
      if (!visited.has(child)) {
        if (hasCycle(child, visited, recStack)) {
          return true;
        }
      } else if (recStack.has(child)) {
        return true;
      }
    }

    recStack.delete(node);
    return false;
  };

  const buildTree = (node) => {
    const children = {};

    for (const child of graph[node]) {
      Object.assign(children, buildTree(child));
    }

    return {
      [node]: children,
    };
  };

  const getDepth = (node) => {
    if (!graph[node].length) return 1;

    let maxDepth = 0;

    for (const child of graph[node]) {
      maxDepth = Math.max(maxDepth, getDepth(child));
    }

    return maxDepth + 1;
  };

  for (const component of components) {
    const componentSet = new Set(component);

    const roots = component.filter(
      (node) =>
        ![...componentSet].some(
          (other) => graph[other].includes(node)
        )
    );

    let root;

    if (roots.length) {
      root = roots.sort()[0];
    } else {
      root = [...component].sort()[0];
    }

    const visited = new Set();
    const recStack = new Set();

    const cycleFound = hasCycle(root, visited, recStack);

    if (cycleFound) {
      total_cycles++;

      hierarchies.push({
        root,
        tree: {},
        has_cycle: true,
      });

      continue;
    }

    const depth = getDepth(root);

    total_trees++;

    if (
      depth > largestDepth ||
      (depth === largestDepth &&
        (largest_tree_root === "" ||
          root < largest_tree_root))
    ) {
      largestDepth = depth;
      largest_tree_root = root;
    }

    hierarchies.push({
      root,
      tree: buildTree(root),
      depth,
    });
  }

  return {
    user_id,
    email_id,
    college_roll_number,
    hierarchies,
    invalid_entries,
    duplicate_edges,
    summary: {
      total_trees,
      total_cycles,
      largest_tree_root,
    },
  };
};