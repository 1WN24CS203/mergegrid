import type { JudgeTestCase, ParamType, ProblemJudgeSpec } from '../judge-specs';

// ---------------------------------------------------------------------------
// Dedicated Language Drivers for C#, Kotlin, Swift, Ruby, PHP, Scala, Dart
// Each driver compiles & runs user code cleanly and emits:
//   <marker>[{"id":"...","ok":true,"val":...,"stdout":"..."}]
// ---------------------------------------------------------------------------

export function buildRubyDriver(
  userCode: string,
  spec: ProblemJudgeSpec,
  testCases: JudgeTestCase[],
  marker: string
): string {
  const casesJson = JSON.stringify(testCases.map((tc) => ({ id: tc.id, args: tc.args })));
  const usesList = spec.params.some((p) => p.type.startsWith('ListNode')) || spec.returnType === 'ListNode';
  const usesTree = spec.params.some((p) => p.type === 'TreeNode') || spec.returnType === 'TreeNode';

  const argConv = spec.params
    .map((p, idx) => {
      if (p.type === 'ListNode') return `_mg_build_list(args[${idx}])`;
      if (p.type === 'ListNode[]') return `args[${idx}].map { |x| _mg_build_list(x) }`;
      if (p.type === 'TreeNode') return `_mg_build_tree(args[${idx}])`;
      return `args[${idx}]`;
    })
    .join(', ');

  let postConv = 'res';
  if (spec.returnType === 'ListNode') postConv = '_mg_list_to_arr(res)';
  if (spec.returnType === 'TreeNode') postConv = '_mg_tree_to_arr(res)';

  return `require 'json'

${usesList ? `class ListNode
  attr_accessor :val, :next
  def initialize(val = 0, _next = nil)
    @val = val
    @next = _next
  end
end

def _mg_build_list(arr)
  dummy = ListNode.new(0)
  cur = dummy
  arr.each do |x|
    cur.next = ListNode.new(x)
    cur = cur.next
  end
  dummy.next
end

def _mg_list_to_arr(head)
  out = []
  cur = head
  while cur && out.length < 10000
    out << cur.val
    cur = cur.next
  end
  out
end
` : ''}
${usesTree ? `class TreeNode
  attr_accessor :val, :left, :right
  def initialize(val = 0, left = nil, right = nil)
    @val = val
    @left = left
    @right = right
  end
end

def _mg_build_tree(arr)
  return nil if arr.nil? || arr.empty? || arr[0].nil?
  root = TreeNode.new(arr[0])
  q = [root]
  i = 1
  while !q.empty? && i < arr.length
    node = q.shift
    if i < arr.length && !arr[i].nil?
      node.left = TreeNode.new(arr[i])
      q << node.left
    end
    i += 1
    if i < arr.length && !arr[i].nil?
      node.right = TreeNode.new(arr[i])
      q << node.right
    end
    i += 1
  end
  root
end

def _mg_tree_to_arr(root)
  return [] if root.nil?
  out = []
  q = [root]
  while !q.empty? && out.length < 10000
    node = q.shift
    if node
      out << node.val
      q << node.left
      q << node.right
    else
      out << nil
    end
  end
  out.pop while !out.empty? && out[-1].nil?
  out
end
` : ''}

# --- USER CODE ---
${userCode}
# --- END USER CODE ---

def _mg_deep_dup(obj)
  JSON.parse(JSON.generate(obj))
end

cases = JSON.parse(${JSON.stringify(casesJson)})
outcomes = []
cases.each do |c|
  args = _mg_deep_dup(c["args"])
  begin
    ${
      spec.isClassDesign && spec.className === 'LRUCache'
        ? `ops, vals = args[0][0], args[0][1]
    obj = nil
    val = []
    ops.each_with_index do |op, idx|
      if op == "LRUCache"
        obj = LRUCache.new(vals[idx][0])
        val << nil
      elsif op == "get"
        val << obj.get(vals[idx][0])
      elsif op == "put"
        obj.put(vals[idx][0], vals[idx][1])
        val << nil
      end
    end`
        : `res = ${spec.fnName}(${argConv})
    val = ${postConv}`
    }
    outcomes << { "id" => c["id"], "ok" => true, "val" => val }
  rescue StandardError => e
    outcomes << { "id" => c["id"], "ok" => false, "err" => "#{e.class}: #{e.message}" }
  end
end
puts ${JSON.stringify(marker)} + JSON.generate(outcomes)
`;
}

export function buildPhpDriver(
  userCode: string,
  spec: ProblemJudgeSpec,
  testCases: JudgeTestCase[],
  marker: string
): string {
  const cleanedCode = userCode
    .replace(/^\s*<\?(?:php)?\s*/i, '')
    .replace(/\?>\s*$/i, '')
    .trim();

  const casesJson = JSON.stringify(testCases.map((tc) => ({ id: tc.id, args: tc.args })));
  const usesList = spec.params.some((p) => p.type.startsWith('ListNode')) || spec.returnType === 'ListNode';
  const usesTree = spec.params.some((p) => p.type === 'TreeNode') || spec.returnType === 'TreeNode';

  const argConv = spec.params
    .map((p, idx) => {
      if (p.type === 'ListNode') return `_mg_build_list($args[${idx}])`;
      if (p.type === 'ListNode[]') return `array_map('_mg_build_list', $args[${idx}])`;
      if (p.type === 'TreeNode') return `_mg_build_tree($args[${idx}])`;
      return `$args[${idx}]`;
    })
    .join(', ');

  let postConv = '$res';
  if (spec.returnType === 'ListNode') postConv = '_mg_list_to_arr($res)';
  if (spec.returnType === 'TreeNode') postConv = '_mg_tree_to_arr($res)';

  return `<?php
${usesList ? `class ListNode {
    public $val = 0;
    public $next = null;
    function __construct($val = 0, $next = null) { $this->val = $val; $this->next = $next; }
}
function _mg_build_list($arr) {
    $dummy = new ListNode(0);
    $cur = $dummy;
    foreach ($arr as $x) { $cur->next = new ListNode($x); $cur = $cur->next; }
    return $dummy->next;
}
function _mg_list_to_arr($head) {
    $out = [];
    while ($head !== null && count($out) < 10000) { $out[] = $head->val; $head = $head->next; }
    return $out;
}
` : ''}
${usesTree ? `class TreeNode {
    public $val = 0;
    public $left = null;
    public $right = null;
    function __construct($val = 0, $left = null, $right = null) { $this->val = $val; $this->left = $left; $this->right = $right; }
}
function _mg_build_tree($arr) {
    if (!$arr || $arr[0] === null) return null;
    $root = new TreeNode($arr[0]);
    $q = [$root];
    $i = 1;
    $n = count($arr);
    while (!empty($q) && $i < $n) {
        $node = array_shift($q);
        if ($i < $n && $arr[$i] !== null) { $node->left = new TreeNode($arr[$i]); $q[] = $node->left; }
        $i++;
        if ($i < $n && $arr[$i] !== null) { $node->right = new TreeNode($arr[$i]); $q[] = $node->right; }
        $i++;
    }
    return $root;
}
function _mg_tree_to_arr($root) {
    if ($root === null) return [];
    $out = [];
    $q = [$root];
    while (!empty($q) && count($out) < 10000) {
        $node = array_shift($q);
        if ($node !== null) { $out[] = $node->val; $q[] = $node->left; $q[] = $node->right; }
        else { $out[] = null; }
    }
    while (!empty($out) && end($out) === null) array_pop($out);
    return $out;
}
` : ''}

// --- USER CODE ---
${cleanedCode}
// --- END USER CODE ---

$cases = json_decode(${JSON.stringify(casesJson)}, true);
$outcomes = [];
foreach ($cases as $c) {
    $args = $c['args'];
    try {
        ${
          spec.isClassDesign && spec.className === 'LRUCache'
            ? `$ops = $args[0][0]; $vals = $args[0][1];
        $obj = null; $val = [];
        for ($i = 0; $i < count($ops); $i++) {
            if ($ops[$i] === 'LRUCache') { $obj = new LRUCache($vals[$i][0]); $val[] = null; }
            elseif ($ops[$i] === 'get') { $val[] = $obj->get($vals[$i][0]); }
            elseif ($ops[$i] === 'put') { $obj->put($vals[$i][0], $vals[$i][1]); $val[] = null; }
        }`
            : `$sol = new Solution();
        $res = $sol->${spec.fnName}(${argConv});
        $val = ${postConv};`
        }
        $outcomes[] = ['id' => $c['id'], 'ok' => true, 'val' => $val];
    } catch (Throwable $e) {
        $outcomes[] = ['id' => $c['id'], 'ok' => false, 'err' => $e->getMessage()];
    }
}
echo ${JSON.stringify(marker)} . json_encode($outcomes) . "\\n";
`;
}

function csharpValueLiteral(val: any, type: ParamType): string {
  if (type === 'int') return String(Number(val));
  if (type === 'boolean') return val ? 'true' : 'false';
  if (type === 'string') return JSON.stringify(String(val));
  if (type === 'int[]') return `new int[] { ${(val as number[]).join(', ')} }`;
  if (type === 'int[][]') {
    const rows = (val as number[][]).map((r) => `new int[] { ${r.join(', ')} }`).join(', ');
    return `new int[][] { ${rows} }`;
  }
  if (type === 'string[]') {
    return `new string[] { ${(val as string[]).map((s) => JSON.stringify(s)).join(', ')} }`;
  }
  if (type === 'char[][]') {
    const rows = (val as string[][])
      .map((r) => `new char[] { ${r.map((ch) => `'${String(ch).replace(/'/g, "\\'")}'`).join(', ')} }`)
      .join(', ');
    return `new char[][] { ${rows} }`;
  }
  if (type === 'ListNode') return `_MgBuildList(new int[] { ${(val as number[]).join(', ')} })`;
  if (type === 'ListNode[]') {
    const rows = (val as number[][]).map((r) => `_MgBuildList(new int[] { ${r.join(', ')} })`).join(', ');
    return `new ListNode[] { ${rows} }`;
  }
  if (type === 'TreeNode') {
    const items = (val as Array<number | null>).map((x) => (x === null ? 'null' : String(x))).join(', ');
    return `_MgBuildTree(new int?[] { ${items} })`;
  }
  return '0';
}

export function buildCSharpDriver(
  userCode: string,
  spec: ProblemJudgeSpec,
  testCases: JudgeTestCase[],
  marker: string
): string {
  const cleanedUserCode = userCode
    .replace(/^\s*using\s+[^;]+;\s*\r?\n/gm, '')
    .trim();

  const usesList = spec.params.some((p) => p.type.startsWith('ListNode')) || spec.returnType === 'ListNode';
  const usesTree = spec.params.some((p) => p.type === 'TreeNode') || spec.returnType === 'TreeNode';

  const caseBlocks = testCases
    .map((tc) => {
      if (spec.isClassDesign && spec.className === 'LRUCache') {
        const [ops, vals] = tc.args[0] as [string[], number[][]];
        const steps = ops
          .map((op, i) => {
            const sep = i > 0 ? 'sb.Append(","); ' : '';
            if (op === 'LRUCache') return `${sep}cache = new LRUCache(${vals[i][0]}); sb.Append("null");`;
            if (op === 'get') return `${sep}sb.Append(cache.Get(${vals[i][0]}));`;
            return `${sep}cache.Put(${vals[i][0]}, ${vals[i][1]}); sb.Append("null");`;
          })
          .join(' ');
        return `            try {
                var sb = new StringBuilder("[");
                LRUCache cache = null;
                ${steps}
                sb.Append("]");
                outcomes.Add("{\\"id\\":\\"${tc.id}\\",\\"ok\\":true,\\"val\\":" + sb.ToString() + "}");
            } catch (Exception ex) {
                outcomes.Add("{\\"id\\":\\"${tc.id}\\",\\"ok\\":false,\\"err\\":\\"" + _MgEsc(ex.Message) + "\\"}");
            }`;
      }
      const callArgs = spec.params.map((p, i) => csharpValueLiteral(tc.args[i], p.type)).join(', ');
      let serExpr = '_MgJson(res)';
      if (spec.returnType === 'ListNode') serExpr = '_MgJson(_MgListToArr(res))';
      if (spec.returnType === 'TreeNode') serExpr = '_MgTreeToJson(res)';
      return `            try {
                var sol = new Solution();
                var res = sol.${spec.fnName}(${callArgs});
                outcomes.Add("{\\"id\\":\\"${tc.id}\\",\\"ok\\":true,\\"val\\":" + ${serExpr} + "}");
            } catch (Exception ex) {
                outcomes.Add("{\\"id\\":\\"${tc.id}\\",\\"ok\\":false,\\"err\\":\\"" + _MgEsc(ex.Message) + "\\"}");
            }`;
    })
    .join('\n');

  return `using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using System.Text;

${usesList ? `public class ListNode {
    public int val;
    public ListNode next;
    public ListNode(int val = 0, ListNode next = null) { this.val = val; this.next = next; }
}` : ''}
${usesTree ? `public class TreeNode {
    public int val;
    public TreeNode left;
    public TreeNode right;
    public TreeNode(int val = 0, TreeNode left = null, TreeNode right = null) {
        this.val = val; this.left = left; this.right = right;
    }
}` : ''}

// --- USER CODE ---
${cleanedUserCode}
// --- END USER CODE ---

public class Program {
    ${usesList ? `static ListNode _MgBuildList(int[] a) {
        var dummy = new ListNode(0); var cur = dummy;
        foreach (var x in a) { cur.next = new ListNode(x); cur = cur.next; }
        return dummy.next;
    }
    static int[] _MgListToArr(ListNode h) {
        var list = new List<int>();
        while (h != null && list.Count < 10000) { list.Add(h.val); h = h.next; }
        return list.ToArray();
    }` : ''}
    ${usesTree ? `static TreeNode _MgBuildTree(int?[] a) {
        if (a == null || a.Length == 0 || !a[0].HasValue) return null;
        var root = new TreeNode(a[0].Value);
        var q = new Queue<TreeNode>(); q.Enqueue(root);
        int i = 1;
        while (q.Count > 0 && i < a.Length) {
            var n = q.Dequeue();
            if (i < a.Length && a[i].HasValue) { n.left = new TreeNode(a[i].Value); q.Enqueue(n.left); }
            i++;
            if (i < a.Length && a[i].HasValue) { n.right = new TreeNode(a[i].Value); q.Enqueue(n.right); }
            i++;
        }
        return root;
    }
    static string _MgTreeToJson(TreeNode root) {
        if (root == null) return "[]";
        var res = new List<string>();
        var q = new Queue<TreeNode>(); q.Enqueue(root);
        while (q.Count > 0 && res.Count < 10000) {
            var n = q.Dequeue();
            if (n != null) { res.Add(n.val.ToString()); q.Enqueue(n.left); q.Enqueue(n.right); }
            else { res.Add("null"); }
        }
        while (res.Count > 0 && res[res.Count - 1] == "null") res.RemoveAt(res.Count - 1);
        return "[" + string.Join(",", res) + "]";
    }` : ''}

    static string _MgEsc(string s) {
        return (s ?? "").Replace("\\\\", "\\\\\\\\").Replace("\\"", "\\\\\\"").Replace("\\n", "\\\\n").Replace("\\r", "");
    }
    static string _MgJson(int v) => v.ToString();
    static string _MgJson(double v) => v.ToString(System.Globalization.CultureInfo.InvariantCulture);
    static string _MgJson(bool v) => v ? "true" : "false";
    static string _MgJson(string v) => v == null ? "null" : "\\"" + _MgEsc(v) + "\\"";
    static string _MgJson(int[] a) => a == null ? "[]" : "[" + string.Join(",", a) + "]";
    static string _MgJson(string[] a) => a == null ? "[]" : "[" + string.Join(",", a.Select(s => _MgJson(s))) + "]";
    static string _MgJson(int[][] a) => a == null ? "[]" : "[" + string.Join(",", a.Select(r => _MgJson(r))) + "]";
    static string _MgJson(IList<int> a) => a == null ? "[]" : "[" + string.Join(",", a) + "]";
    static string _MgJson(IList<IList<int>> a) => a == null ? "[]" : "[" + string.Join(",", a.Select(r => "[" + string.Join(",", r) + "]")) + "]";
    static string _MgJson(IList<IList<string>> a) => a == null ? "[]" : "[" + string.Join(",", a.Select(r => "[" + string.Join(",", r.Select(s => _MgJson(s))) + "]")) + "]";

    public static void Main() {
        var outcomes = new List<string>();
${caseBlocks}
        Console.WriteLine(${JSON.stringify(marker)} + "[" + string.Join(",", outcomes) + "]");
    }
}
`;
}

function kotlinValueLiteral(val: any, type: ParamType): string {
  if (type === 'int') return String(Number(val));
  if (type === 'boolean') return val ? 'true' : 'false';
  if (type === 'string') return JSON.stringify(String(val));
  if (type === 'int[]') return `intArrayOf(${(val as number[]).join(', ')})`;
  if (type === 'int[][]') {
    const rows = (val as number[][]).map((r) => `intArrayOf(${r.join(', ')})`).join(', ');
    return `arrayOf(${rows})`;
  }
  if (type === 'string[]') {
    return `arrayOf(${(val as string[]).map((s) => JSON.stringify(s)).join(', ')})`;
  }
  if (type === 'char[][]') {
    const rows = (val as string[][])
      .map((r) => `charArrayOf(${r.map((ch) => `'${String(ch).replace(/'/g, "\\'")}'`).join(', ')})`)
      .join(', ');
    return `arrayOf(${rows})`;
  }
  if (type === 'ListNode') return `_mgBuildList(intArrayOf(${(val as number[]).join(', ')}))`;
  if (type === 'ListNode[]') {
    const rows = (val as number[][]).map((r) => `_mgBuildList(intArrayOf(${r.join(', ')}))`).join(', ');
    return `arrayOf(${rows})`;
  }
  if (type === 'TreeNode') {
    const items = (val as Array<number | null>).map((x) => (x === null ? 'null' : String(x))).join(', ');
    return `_mgBuildTree(arrayOf<Int?>(${items}))`;
  }
  return '0';
}

export function buildKotlinDriver(
  userCode: string,
  spec: ProblemJudgeSpec,
  testCases: JudgeTestCase[],
  marker: string
): string {
  const usesList = spec.params.some((p) => p.type.startsWith('ListNode')) || spec.returnType === 'ListNode';
  const usesTree = spec.params.some((p) => p.type === 'TreeNode') || spec.returnType === 'TreeNode';

  const caseBlocks = testCases
    .map((tc) => {
      const callArgs = spec.params.map((p, i) => kotlinValueLiteral(tc.args[i], p.type)).join(', ');
      let serExpr = '_mgJson(res)';
      if (spec.returnType === 'ListNode') serExpr = '_mgJson(_mgListToArr(res))';
      if (spec.returnType === 'TreeNode') serExpr = '_mgTreeToJson(res)';
      return `    try {
        val sol = Solution()
        val res = sol.${spec.fnName}(${callArgs})
        outcomes.add("""{"id":"${tc.id}","ok":true,"val":${'$'}{${serExpr}}}""")
    } catch (e: Exception) {
        outcomes.add("""{"id":"${tc.id}","ok":false,"err":"${'$'}{_mgEsc(e.message ?: "Error")}"}""")
    }`;
    })
    .join('\n');

  return `import java.util.*

${usesList ? `class ListNode(var \`val\`: Int) { var next: ListNode? = null }` : ''}
${usesTree ? `class TreeNode(var \`val\`: Int) { var left: TreeNode? = null; var right: TreeNode? = null }` : ''}

// --- USER CODE ---
${userCode}
// --- END USER CODE ---

${usesList ? `fun _mgBuildList(a: IntArray): ListNode? {
    val dummy = ListNode(0); var cur = dummy
    for (x in a) { cur.next = ListNode(x); cur = cur.next!! }
    return dummy.next
}
fun _mgListToArr(h: ListNode?): IntArray {
    val list = mutableListOf<Int>(); var cur = h
    while (cur != null && list.size < 10000) { list.add(cur.\`val\`); cur = cur.next }
    return list.toIntArray()
}` : ''}
${usesTree ? `fun _mgBuildTree(a: Array<Int?>): TreeNode? {
    if (a.isEmpty() || a[0] == null) return null
    val root = TreeNode(a[0]!!); val q: Queue<TreeNode> = LinkedList(); q.add(root)
    var i = 1
    while (q.isNotEmpty() && i < a.size) {
        val n = q.poll()
        if (i < a.size && a[i] != null) { n.left = TreeNode(a[i]!!); q.add(n.left!!) }
        i++
        if (i < a.size && a[i] != null) { n.right = TreeNode(a[i]!!); q.add(n.right!!) }
        i++
    }
    return root
}
fun _mgTreeToJson(root: TreeNode?): String {
    if (root == null) return "[]"
    val res = mutableListOf<String>(); val q: Queue<TreeNode?> = LinkedList(); q.add(root)
    while (q.isNotEmpty() && res.size < 10000) {
        val n = q.poll()
        if (n != null) { res.add(n.\`val\`.toString()); q.add(n.left); q.add(n.right) }
        else res.add("null")
    }
    while (res.isNotEmpty() && res.last() == "null") res.removeAt(res.size - 1)
    return "[" + res.joinToString(",") + "]"
}` : ''}

fun _mgEsc(s: String): String = s.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"").replace("\\n", "\\\\n")
fun _mgJson(v: Int): String = v.toString()
fun _mgJson(v: Double): String = v.toString()
fun _mgJson(v: Boolean): String = if (v) "true" else "false"
fun _mgJson(v: String): String = "\\"" + _mgEsc(v) + "\\""
fun _mgJson(a: IntArray): String = "[" + a.joinToString(",") + "]"
fun _mgJson(a: Array<String>): String = "[" + a.joinToString(",") { _mgJson(it) } + "]"
fun _mgJson(a: Array<IntArray>): String = "[" + a.joinToString(",") { _mgJson(it) } + "]"
fun _mgJson(a: List<*>): String = "[" + a.joinToString(",") {
    when (it) {
        is Int -> it.toString()
        is String -> _mgJson(it)
        is List<*> -> _mgJson(it)
        else -> it.toString()
    }
} + "]"

fun main() {
    val outcomes = mutableListOf<String>()
${caseBlocks}
    println(${JSON.stringify(marker)} + "[" + outcomes.joinToString(",") + "]")
}
`;
}

function swiftValueLiteral(val: any, type: ParamType): string {
  if (type === 'int') return String(Number(val));
  if (type === 'boolean') return val ? 'true' : 'false';
  if (type === 'string') return JSON.stringify(String(val));
  if (type === 'int[]') return `[${(val as number[]).join(', ')}]`;
  if (type === 'int[][]') {
    return `[${(val as number[][]).map((r) => `[${r.join(', ')}]`).join(', ')}]`;
  }
  if (type === 'string[]') {
    return `[${(val as string[]).map((s) => JSON.stringify(s)).join(', ')}]`;
  }
  if (type === 'char[][]') {
    const rows = (val as string[][])
      .map((r) => `[${r.map((ch) => `Character(${JSON.stringify(String(ch))})`).join(', ')}]`)
      .join(', ');
    return `[${rows}]`;
  }
  if (type === 'ListNode') return `_mgBuildList([${(val as number[]).join(', ')}])`;
  if (type === 'ListNode[]') {
    return `[${(val as number[][]).map((r) => `_mgBuildList([${r.join(', ')}])`).join(', ')}]`;
  }
  if (type === 'TreeNode') {
    const items = (val as Array<number | null>).map((x) => (x === null ? 'nil' : String(x))).join(', ');
    return `_mgBuildTree([${items}])`;
  }
  return '0';
}

export function buildSwiftDriver(
  userCode: string,
  spec: ProblemJudgeSpec,
  testCases: JudgeTestCase[],
  marker: string
): string {
  const usesList = spec.params.some((p) => p.type.startsWith('ListNode')) || spec.returnType === 'ListNode';
  const usesTree = spec.params.some((p) => p.type === 'TreeNode') || spec.returnType === 'TreeNode';

  const caseBlocks = testCases
    .map((tc) => {
      const callArgs = spec.params.map((p, i) => swiftValueLiteral(tc.args[i], p.type)).join(', ');
      let serExpr = '_mgJson(res)';
      if (spec.returnType === 'ListNode') serExpr = '_mgJson(_mgListToArr(res))';
      if (spec.returnType === 'TreeNode') serExpr = '_mgTreeToJson(res)';
      return `do {
    let sol = Solution()
    let res = sol.${spec.fnName}(${callArgs})
    outcomes.append("{\\"id\\":\\"${tc.id}\\",\\"ok\\":true,\\"val\\":" + ${serExpr} + "}")
}`;
    })
    .join('\n');

  return `import Foundation

${usesList ? `public class ListNode {
    public var val: Int
    public var next: ListNode?
    public init(_ val: Int = 0, _ next: ListNode? = nil) { self.val = val; self.next = next }
}
func _mgBuildList(_ a: [Int]) -> ListNode? {
    let dummy = ListNode(0); var cur = dummy
    for x in a { cur.next = ListNode(x); cur = cur.next! }
    return dummy.next
}
func _mgListToArr(_ h: ListNode?) -> [Int] {
    var out: [Int] = []; var cur = h
    while cur != nil && out.count < 10000 { out.append(cur!.val); cur = cur!.next }
    return out
}` : ''}
${usesTree ? `public class TreeNode {
    public var val: Int
    public var left: TreeNode?
    public var right: TreeNode?
    public init(_ val: Int = 0, _ left: TreeNode? = nil, _ right: TreeNode? = nil) {
        self.val = val; self.left = left; self.right = right
    }
}
func _mgBuildTree(_ a: [Int?]) -> TreeNode? {
    guard let first = a.first, let rootVal = first else { return nil }
    let root = TreeNode(rootVal); var q: [TreeNode] = [root]; var i = 1
    while !q.isEmpty && i < a.count {
        let n = q.removeFirst()
        if i < a.count, let lv = a[i] { let ln = TreeNode(lv); n.left = ln; q.append(ln) }
        i += 1
        if i < a.count, let rv = a[i] { let rn = TreeNode(rv); n.right = rn; q.append(rn) }
        i += 1
    }
    return root
}
func _mgTreeToJson(_ root: TreeNode?) -> String {
    guard let root = root else { return "[]" }
    var res: [String] = []; var q: [TreeNode?] = [root]
    while !q.isEmpty && res.count < 10000 {
        let n = q.removeFirst()
        if let n = n { res.append("\\(n.val)"); q.append(n.left); q.append(n.right) }
        else { res.append("null") }
    }
    while res.last == "null" { res.removeLast() }
    return "[" + res.joined(separator: ",") + "]"
}` : ''}

func _mgEsc(_ s: String) -> String {
    return s.replacingOccurrences(of: "\\\\", with: "\\\\\\\\")
        .replacingOccurrences(of: "\\"", with: "\\\\\\"")
        .replacingOccurrences(of: "\\n", with: "\\\\n")
}
func _mgJson(_ v: Int) -> String { return "\\(v)" }
func _mgJson(_ v: Double) -> String { return "\\(v)" }
func _mgJson(_ v: Bool) -> String { return v ? "true" : "false" }
func _mgJson(_ v: String) -> String { return "\\"" + _mgEsc(v) + "\\"" }
func _mgJson(_ a: [Int]) -> String { return "[" + a.map { "\\($0)" }.joined(separator: ",") + "]" }
func _mgJson(_ a: [String]) -> String { return "[" + a.map { _mgJson($0) }.joined(separator: ",") + "]" }
func _mgJson(_ a: [[Int]]) -> String { return "[" + a.map { _mgJson($0) }.joined(separator: ",") + "]" }
func _mgJson(_ a: [[String]]) -> String { return "[" + a.map { "[" + $0.map { _mgJson($0) }.joined(separator: ",") + "]" }.joined(separator: ",") + "]" }

// --- USER CODE ---
${userCode}
// --- END USER CODE ---

var outcomes: [String] = []
${caseBlocks}
print(${JSON.stringify(marker)} + "[" + outcomes.joined(separator: ",") + "]")
`;
}

function scalaValueLiteral(val: any, type: ParamType): string {
  if (type === 'int') return String(Number(val));
  if (type === 'boolean') return val ? 'true' : 'false';
  if (type === 'string') return JSON.stringify(String(val));
  if (type === 'int[]') return `Array(${(val as number[]).join(', ')})`;
  if (type === 'int[][]') {
    const rows = (val as number[][]).map((r) => `Array(${r.join(', ')})`).join(', ');
    return `Array(${rows})`;
  }
  if (type === 'string[]') {
    return `Array(${(val as string[]).map((s) => JSON.stringify(s)).join(', ')})`;
  }
  if (type === 'char[][]') {
    const rows = (val as string[][])
      .map((r) => `Array(${r.map((ch) => `'${String(ch).replace(/'/g, "\\'")}'`).join(', ')})`)
      .join(', ');
    return `Array(${rows})`;
  }
  if (type === 'ListNode') return `_mgBuildList(Array(${(val as number[]).join(', ')}))`;
  if (type === 'ListNode[]') {
    const rows = (val as number[][]).map((r) => `_mgBuildList(Array(${r.join(', ')}))`).join(', ');
    return `Array(${rows})`;
  }
  if (type === 'TreeNode') {
    const items = (val as Array<number | null>).map((x) => (x === null ? 'null' : String(x))).join(', ');
    return `_mgBuildTree(Array[Integer](${items}))`;
  }
  return '0';
}

export function buildScalaDriver(
  userCode: string,
  spec: ProblemJudgeSpec,
  testCases: JudgeTestCase[],
  marker: string
): string {
  const usesList = spec.params.some((p) => p.type.startsWith('ListNode')) || spec.returnType === 'ListNode';
  const usesTree = spec.params.some((p) => p.type === 'TreeNode') || spec.returnType === 'TreeNode';

  const caseBlocks = testCases
    .map((tc) => {
      const callArgs = spec.params.map((p, i) => scalaValueLiteral(tc.args[i], p.type)).join(', ');
      let serExpr = '_mgJson(res)';
      if (spec.returnType === 'ListNode') serExpr = '_mgJson(_mgListToArr(res))';
      if (spec.returnType === 'TreeNode') serExpr = '_mgTreeToJson(res)';
      return `    try {
      val res = Solution.${spec.fnName}(${callArgs})
      outcomes += s"""{"id":"${tc.id}","ok":true,"val":${'$'}{${serExpr}}}"""
    } catch {
      case e: Throwable =>
        outcomes += s"""{"id":"${tc.id}","ok":false,"err":"${'$'}{_mgEsc(e.getMessage)}"}"""
    }`;
    })
    .join('\n');

  return `import scala.collection.mutable

${usesList ? `class ListNode(_x: Int = 0, _next: ListNode = null) { var next: ListNode = _next; var x: Int = _x }` : ''}
${usesTree ? `class TreeNode(_value: Int = 0, _left: TreeNode = null, _right: TreeNode = null) { var value: Int = _value; var left: TreeNode = _left; var right: TreeNode = _right }` : ''}

// --- USER CODE ---
${userCode}
// --- END USER CODE ---

object Main {
  ${usesList ? `def _mgBuildList(a: Array[Int]): ListNode = {
    val dummy = new ListNode(0); var cur = dummy
    for (v <- a) { cur.next = new ListNode(v); cur = cur.next }
    dummy.next
  }
  def _mgListToArr(h: ListNode): Array[Int] = {
    val buf = mutable.ArrayBuffer[Int](); var cur = h
    while (cur != null && buf.length < 10000) { buf += cur.x; cur = cur.next }
    buf.toArray
  }` : ''}
  ${usesTree ? `def _mgBuildTree(a: Array[Integer]): TreeNode = {
    if (a.isEmpty || a(0) == null) return null
    val root = new TreeNode(a(0)); val q = mutable.Queue[TreeNode](root); var i = 1
    while (q.nonEmpty && i < a.length) {
      val n = q.dequeue()
      if (i < a.length && a(i) != null) { n.left = new TreeNode(a(i)); q.enqueue(n.left) }
      i += 1
      if (i < a.length && a(i) != null) { n.right = new TreeNode(a(i)); q.enqueue(n.right) }
      i += 1
    }
    root
  }
  def _mgTreeToJson(root: TreeNode): String = {
    if (root == null) return "[]"
    val buf = mutable.ArrayBuffer[String](); val q = mutable.Queue[TreeNode](root)
    while (q.nonEmpty && buf.length < 10000) {
      val n = q.dequeue()
      if (n != null) { buf += n.value.toString; q.enqueue(n.left); q.enqueue(n.right) }
      else buf += "null"
    }
    while (buf.nonEmpty && buf.last == "null") buf.remove(buf.length - 1)
    "[" + buf.mkString(",") + "]"
  }` : ''}

  def _mgEsc(s: String): String = if (s == null) "" else s.replace("\\\\", "\\\\\\\\").replace("\\"", "\\\\\\"").replace("\\n", "\\\\n")
  def _mgJson(v: Int): String = v.toString
  def _mgJson(v: Double): String = v.toString
  def _mgJson(v: Boolean): String = if (v) "true" else "false"
  def _mgJson(v: String): String = "\\"" + _mgEsc(v) + "\\""
  def _mgJson(a: Array[Int]): String = "[" + a.mkString(",") + "]"
  def _mgJson(a: Array[Array[Int]]): String = "[" + a.map(_mgJson).mkString(",") + "]"
  def _mgJson(a: List[Any]): String = "[" + a.map {
    case x: Int => x.toString
    case s: String => _mgJson(s)
    case l: List[_] => _mgJson(l)
    case other => other.toString
  }.mkString(",") + "]"

  def main(args: Array[String]): Unit = {
    val outcomes = mutable.ArrayBuffer[String]()
${caseBlocks}
    println(${JSON.stringify(marker)} + "[" + outcomes.mkString(",") + "]")
  }
}
`;
}

export function buildDartDriver(
  userCode: string,
  spec: ProblemJudgeSpec,
  testCases: JudgeTestCase[],
  marker: string
): string {
  const casesJson = JSON.stringify(testCases.map((tc) => ({ id: tc.id, args: tc.args })));
  const usesList = spec.params.some((p) => p.type.startsWith('ListNode')) || spec.returnType === 'ListNode';
  const usesTree = spec.params.some((p) => p.type === 'TreeNode') || spec.returnType === 'TreeNode';

  const argConv = spec.params
    .map((p, idx) => {
      if (p.type === 'int') return `(args[${idx}] as num).toInt()`;
      if (p.type === 'boolean') return `args[${idx}] as bool`;
      if (p.type === 'string') return `args[${idx}] as String`;
      if (p.type === 'int[]') return `List<int>.from((args[${idx}] as List).map((e) => (e as num).toInt()))`;
      if (p.type === 'int[][]') return `(args[${idx}] as List).map((r) => List<int>.from((r as List).map((e) => (e as num).toInt()))).toList()`;
      if (p.type === 'string[]') return `List<String>.from(args[${idx}] as List)`;
      if (p.type === 'char[][]') return `(args[${idx}] as List).map((r) => List<String>.from(r as List)).toList()`;
      if (p.type === 'ListNode') return `_mgBuildList(List<int>.from((args[${idx}] as List).map((e) => (e as num).toInt())))`;
      if (p.type === 'ListNode[]') return `(args[${idx}] as List).map((r) => _mgBuildList(List<int>.from((r as List).map((e) => (e as num).toInt())))).toList()`;
      if (p.type === 'TreeNode') return `_mgBuildTree(List<int?>.from((args[${idx}] as List).map((e) => e == null ? null : (e as num).toInt())))`;
      return `args[${idx}]`;
    })
    .join(', ');

  let postConv = 'res';
  if (spec.returnType === 'ListNode') postConv = '_mgListToArr(res)';
  if (spec.returnType === 'TreeNode') postConv = '_mgTreeToArr(res)';

  return `import 'dart:convert';
import 'dart:collection';
import 'dart:math';

${usesList ? `class ListNode {
  int val;
  ListNode? next;
  ListNode([this.val = 0, this.next]);
}
ListNode? _mgBuildList(List<int> a) {
  final dummy = ListNode(0); var cur = dummy;
  for (final x in a) { cur.next = ListNode(x); cur = cur.next!; }
  return dummy.next;
}
List<int> _mgListToArr(ListNode? h) {
  final out = <int>[]; var cur = h;
  while (cur != null && out.length < 10000) { out.add(cur.val); cur = cur.next; }
  return out;
}` : ''}
${usesTree ? `class TreeNode {
  int val;
  TreeNode? left;
  TreeNode? right;
  TreeNode([this.val = 0, this.left, this.right]);
}
TreeNode? _mgBuildTree(List<int?> a) {
  if (a.isEmpty || a[0] == null) return null;
  final root = TreeNode(a[0]!); final q = Queue<TreeNode>()..add(root); var i = 1;
  while (q.isNotEmpty && i < a.length) {
    final n = q.removeFirst();
    if (i < a.length && a[i] != null) { n.left = TreeNode(a[i]!); q.add(n.left!); }
    i++;
    if (i < a.length && a[i] != null) { n.right = TreeNode(a[i]!); q.add(n.right!); }
    i++;
  }
  return root;
}
List<int?> _mgTreeToArr(TreeNode? root) {
  if (root == null) return [];
  final out = <int?>[]; final q = Queue<TreeNode?>()..add(root);
  while (q.isNotEmpty && out.length < 10000) {
    final n = q.removeFirst();
    if (n != null) { out.add(n.val); q.add(n.left); q.add(n.right); }
    else out.add(null);
  }
  while (out.isNotEmpty && out.last == null) out.removeLast();
  return out;
}` : ''}

// --- USER CODE ---
${userCode}
// --- END USER CODE ---

void main() {
  final cases = jsonDecode(${JSON.stringify(casesJson)}) as List;
  final outcomes = <Map<String, dynamic>>[];
  for (final c in cases) {
    final args = c['args'] as List;
    try {
      ${
        spec.isClassDesign && spec.className === 'LRUCache'
          ? `final ops = List<String>.from(args[0][0] as List);
      final vals = (args[0][1] as List).map((r) => List<int>.from((r as List).map((e) => (e as num).toInt()))).toList();
      LRUCache? obj;
      final val = <dynamic>[];
      for (var i = 0; i < ops.length; i++) {
        if (ops[i] == 'LRUCache') { obj = LRUCache(vals[i][0]); val.add(null); }
        else if (ops[i] == 'get') { val.add(obj!.get(vals[i][0])); }
        else if (ops[i] == 'put') { obj!.put(vals[i][0], vals[i][1]); val.add(null); }
      }`
          : `final sol = Solution();
      final res = sol.${spec.fnName}(${argConv});
      final val = ${postConv};`
      }
      outcomes.add({'id': c['id'], 'ok': true, 'val': val});
    } catch (e) {
      outcomes.add({'id': c['id'], 'ok': false, 'err': e.toString()});
    }
  }
  print(${JSON.stringify(marker)} + jsonEncode(outcomes));
}
`;
}
