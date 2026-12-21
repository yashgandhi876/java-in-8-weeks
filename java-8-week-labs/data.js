/* Content for the labs. Java answers and solutions are checked against a real JDK by test/verify.mjs */
window.LAB_DATA = (() => { const J = String.raw; return {
predict: [
 {code:'System.out.println(7 / 2 + " " + 7 / 2.0);', out:'3 3.5', why:'int ÷ int drops the decimal part. One double is enough to make the result a double.'},
 {code:'System.out.println(1 + 2 + "3" + 4 + 5);', out:'3345', why:'Java works left to right. 1 + 2 is 3, but once a String joins in, every + after it glues text.'},
 {code:'String a = "hi";\nString b = new String("hi");\nSystem.out.println((a == b) + " " + a.equals(b));', out:'false true', why:'== asks “same object?”. equals asks “same text?”. new String always makes a new object.'},
 {code:'String s = "java";\ns.toUpperCase();\nSystem.out.println(s);', out:'java', why:'Strings never change. toUpperCase returns a new String, and this code throws it away.'},
 {code:'int x = 5;\nSystem.out.println(x++ + " " + x + " " + ++x);', out:'5 6 7', why:'x++ gives the old value, then adds one. ++x adds one first.'},
 {code:'Integer a = 127, b = 127, c = 1000, d = 1000;\nSystem.out.println((a == b) + " " + (c == d));', out:'true false', why:'Java reuses Integer objects from -128 to 127. Outside that range you get different objects, so compare with equals.'},
 {code:'try {\n    System.out.print("A");\n    int n = 1 / 0;\n    System.out.print("B");\n} catch (ArithmeticException e) {\n    System.out.print("C");\n} finally {\n    System.out.println("D");\n}', out:'ACD', why:'The error jumps straight to catch, so B never prints. finally always runs.'},
 {code:'class Animal { String sound() { return "..."; } }\nclass Dog extends Animal { String sound() { return "Woof"; } }\nAnimal pet = new Dog();\nSystem.out.println(pet.sound());', out:'Woof', why:'The real object decides which method runs, not the type of the variable. That is runtime polymorphism.'},
 {code:'int[] a = {1, 2, 3};\nint[] b = a;\nb[0] = 99;\nSystem.out.println(a[0]);', out:'99', why:'b = a copies the reference, not the array. Both names point to the same array.'},
 {code:'char c = \'A\';\nSystem.out.println(c + 1);\n', out:'66', why:'char + int becomes an int. \'A\' is 65. Use (char)(c + 1) to get B.'}
],
sql: {
 schema: `CREATE TABLE departments (id INT PRIMARY KEY, name VARCHAR(50));
CREATE TABLE employees (id INT PRIMARY KEY, name VARCHAR(50), salary INT, dept_id INT, manager_id INT,
  FOREIGN KEY (dept_id) REFERENCES departments(id));
INSERT INTO departments VALUES (1,'IT'), (2,'HR'), (3,'Sales');
INSERT INTO employees VALUES (1,'Anita',150000,1,NULL), (2,'Rhea',90000,1,1), (3,'Zoya',160000,1,1),
  (4,'Amit',60000,2,1), (5,'Neha',65000,2,4), (6,'Karan',90000,1,1);`,
 /* second, hidden data set: catches queries that only work by luck */
 schema2: `CREATE TABLE departments (id INT PRIMARY KEY, name VARCHAR(50));
CREATE TABLE employees (id INT PRIMARY KEY, name VARCHAR(50), salary INT, dept_id INT, manager_id INT);
INSERT INTO departments VALUES (1,'IT'), (2,'HR'), (3,'Sales'), (4,'Ops');
INSERT INTO employees VALUES (1,'Anita',120000,1,NULL), (2,'Rhea',200000,1,1), (3,'Zoya',200000,1,1), (4,'Amit',62000,2,1), (5,'Neha',70000,2,4), (6,'Karan',40000,3,1), (7,'Dev',40000,3,6), (8,'Isha',90000,3,6), (9,'Om',90000,3,6);`,
 missions: [
  {t:'Show the name and salary of everyone earning 90000 or more, highest first.', sol:'SELECT name, salary FROM employees WHERE salary >= 90000 ORDER BY salary DESC;', hint:'SELECT … FROM … WHERE … ORDER BY … DESC', keys:[1], cols:2},
  {t:'Count the employees in each department. Show dept_id and the count.', sol:'SELECT dept_id, COUNT(*) FROM employees GROUP BY dept_id;', hint:'GROUP BY dept_id, with COUNT(*)', cols:2},
  {t:'Show dept_id and average salary, but only for departments where the average is above 100000.', sol:'SELECT dept_id, AVG(salary) FROM employees GROUP BY dept_id HAVING AVG(salary) > 100000;', hint:'WHERE can’t use AVG. Filter groups with HAVING.', cols:2},
  {t:'Show each employee’s name with their department name.', sol:'SELECT e.name, d.name FROM employees e JOIN departments d ON e.dept_id = d.id;', hint:'JOIN departments d ON e.dept_id = d.id', cols:2},
  {t:'Which departments have no employees? Show the department name.', sol:'SELECT d.name FROM departments d LEFT JOIN employees e ON e.dept_id = d.id WHERE e.id IS NULL;', hint:'LEFT JOIN from departments, then keep the rows where the employee is NULL.', cols:1},
  {t:'Show every employee’s name with their manager’s name. Anita has no manager but must still appear.', sol:'SELECT e.name, m.name FROM employees e LEFT JOIN employees m ON e.manager_id = m.id;', hint:'Join the table to itself. An INNER JOIN would lose Anita.', cols:2},
  {t:'Who earns more than their own manager? Show the name.', sol:'SELECT e.name FROM employees e JOIN employees m ON e.manager_id = m.id WHERE e.salary > m.salary;', hint:'Self join, then compare e.salary with m.salary.', cols:1},
  {t:'Find the second highest salary. If two people share the top salary, it still means the next different one.', sol:'SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees);', hint:'The biggest salary that is smaller than the biggest salary.', cols:1},
  {t:'Which salaries are earned by more than one person? Show the salary.', sol:'SELECT salary FROM employees GROUP BY salary HAVING COUNT(*) > 1;', hint:'GROUP BY salary, then HAVING COUNT(*) > 1', cols:1},
  {t:'Show the top earner in each department: dept_id, name, salary. If two people tie, show both.', sol:'SELECT dept_id, name, salary FROM (SELECT dept_id, name, salary, DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk FROM employees) t WHERE rnk = 1;', hint:'DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) in a subquery, then keep rank 1.', cols:3},
  {t:'Give everyone in HR (dept_id 2) a 10% raise.', sol:'UPDATE employees SET salary = salary * 110 / 100 WHERE dept_id = 2;', hint:'UPDATE … SET … WHERE. Without WHERE, everyone gets the raise.', state:'SELECT id, ROUND(salary) FROM employees ORDER BY id'},
  {t:'Delete employees who earn less than 65000.', sol:'DELETE FROM employees WHERE salary < 65000;', hint:'Run it as a SELECT first to see which rows it would hit.', state:'SELECT id FROM employees ORDER BY id'}
 ]},
ng: [
 {title:'Auth interceptor',task:'Add the header Authorization: Bearer <token> to the request when there is a token. Without a token, pass the request on unchanged.',
  start:J`const authInterceptor = (req, next) => {
  const token = inject(AuthService).token;
  // your code here
  return next(req);
};`,sol:J`const authInterceptor = (req, next) => {
  const token = inject(AuthService).token;
  return next(token ? req.clone({ setHeaders: { Authorization: 'Bearer ' + token } }) : req);
};`,tests:J`auth.token = 'abc'; const original = request({ Accept: 'json' }); let sent = authInterceptor(original, r => r);
check('adds the token', sent.headers.get('Authorization'), 'Bearer abc');
check('keeps the other headers', sent.headers.get('Accept'), 'json');
check('does not change the original request', original.headers.get('Authorization'), null);
auth.token = null; sent = authInterceptor(request({}), r => r);
check('no header without a token', sent.headers.has('Authorization'), false);`},
 {title:'Route guard',task:'Let logged-in users through. Send everyone else to /login.',
  start:J`const authGuard = () => {
  const auth = inject(AuthService);
  // your code here
  return true;
};`,sol:J`const authGuard = () => {
  const auth = inject(AuthService);
  return auth.isLoggedIn() ? true : inject(Router).createUrlTree(['/login']);
};`,tests:J`auth.token = 'abc'; check('logged in', authGuard(), true);
auth.token = null; check('logged out goes to login', authGuard(), 'UrlTree(/login)');`},
 {title:'Computed total',task:'total should follow the expenses signal and the chosen category. The category ALL adds up everything.',
  start:J`const expenses = signal([]);
const category = signal('ALL');
const total = computed(() => {
  // your code here
  return 0;
});`,sol:J`const expenses = signal([]);
const category = signal('ALL');
const total = computed(() => expenses()
  .filter(e => category() === 'ALL' || e.category === category())
  .reduce((sum, e) => sum + e.amount, 0));`,tests:J`check('no expenses', total(), 0);
expenses.set([{ amount: 250, category: 'FOOD' }, { amount: 15000, category: 'RENT' }, { amount: 50, category: 'FOOD' }]);
check('all', total(), 15300);
category.set('FOOD'); check('only FOOD', total(), 300);
expenses.update(list => [...list, { amount: 100, category: 'FOOD' }]); check('after adding one', total(), 400);`},
 {title:'Custom form validator',task:'Return null when the date is today or earlier. For a later date, return { futureDate: true }. An empty value is fine, because required handles that.',
  start:J`const notInFuture = control => {
  const today = new Date().toLocaleDateString('en-CA');   // like 2026-01-31
  // your code here
  return null;
};`,sol:J`const notInFuture = control => {
  const today = new Date().toLocaleDateString('en-CA');
  return control.value && control.value > today ? { futureDate: true } : null;
};`,tests:J`check('past date', notInFuture({ value: '2020-01-01' }), null);
check('today', notInFuture({ value: new Date().toLocaleDateString('en-CA') }), null);
check('future date', notInFuture({ value: '2999-01-01' }), { futureDate: true });
check('empty', notInFuture({ value: '' }), null);`}
],
ngFakes: J`const out = [], check = (n, got, want) => { const f = v => v === undefined ? 'undefined' : JSON.stringify(v), ok = f(got) === f(want); out.push((ok ? 'PASS  ' : 'FAIL  ') + n + (ok ? '' : ': expected ' + f(want) + ', got ' + f(got))); };
const auth = { token: null, isLoggedIn() { return !!this.token; } }, AuthService = 'AuthService', Router = 'Router';
const inject = x => x === AuthService ? auth : { createUrlTree: p => 'UrlTree(' + p.join('/') + ')', parseUrl: u => 'UrlTree(' + u + ')' };
const signal = v => Object.assign(() => v, { set: x => { v = x; }, update: f => { v = f(v); } }), computed = f => () => f();
const Headers_ = o => ({ get: k => o[k] ?? null, has: k => k in o, set: (k, v) => Headers_({ ...o, [k]: v }), all: o });
const request = h => { const headers = h.all ? h : Headers_(h); return { headers, clone: (o = {}) => request({ ...(o.headers || headers).all, ...o.setHeaders }) }; };`,
react: [
 {title:'Send the token',task:'Write api. It calls fetch(path, options) and adds the header Authorization: Bearer <token> when localStorage has a token. Keep everything else the caller passed, such as the method and body, and don’t change their options object.',
  start:J`const api = (path, options = {}) => {
  const token = localStorage.getItem('token');
  // your code here
  return fetch(path, options);
};`,sol:J`const api = (path, options = {}) => {
  const token = localStorage.getItem('token');
  const headers = { ...options.headers };
  if (token) headers.Authorization = 'Bearer ' + token;
  return fetch(path, { ...options, headers });
};`,tests:J`const sent = async (...args) => { forget(); await api(...args); return lastCall(); };
localStorage.setItem('token', 'abc'); const mine = { method: 'POST', body: '{"amount":250}', headers: { Accept: 'json' } }; let call = await sent('/api/expenses', mine);
check('adds the token', call.header('Authorization'), 'Bearer abc');
check('keeps the other headers', call.header('Accept'), 'json');
check('keeps the path, method and body', [call.path, call.method, call.body], ['/api/expenses', 'POST', '{"amount":250}']);
check('does not change the caller’s options', mine, { method: 'POST', body: '{"amount":250}', headers: { Accept: 'json' } });
check('works without options', (await sent('/x')).header('Authorization'), 'Bearer abc');
localStorage.removeItem('token'); check('no header without a token', (await sent('/x')).header('Authorization'), null);`},
 {title:'Route guard',task:'Show children to logged-in users. Send everyone else to /login. JSX like <Navigate to="/login" /> is a short way to write createElement(Navigate, { to: "/login" }), so use createElement here.',
  start:J`const RequireAuth = ({ children }) => {
  // your code here
  return children;
};`,sol:J`const RequireAuth = ({ children }) => {
  return isLoggedIn() ? children : createElement(Navigate, { to: '/login' });
};`,tests:J`localStorage.setItem('token', 'abc'); check('logged in', RequireAuth({ children: 'the page' }), 'the page');
localStorage.removeItem('token'); const seen = RequireAuth({ children: 'the page' });
check('logged out goes to login', [seen?.type, seen?.props?.to], ['Navigate', '/login']);`},
 {title:'Update a list in state',task:'React only notices a new array. Write add (at the end), remove and update so that each returns a new list and never changes the old one.',
  start:J`const add = (list, expense) => {
  list.push(expense);          // this changes the old list
  return list;
};
const remove = (list, id) => {
  // your code here
  return list;
};
const update = (list, changed) => {
  // your code here: replace the expense that has the same id
  return list;
};`,sol:J`const add = (list, expense) => [...list, expense];
const remove = (list, id) => list.filter(e => e.id !== id);
const update = (list, changed) => list.map(e => e.id === changed.id ? changed : e);`,tests:J`const old = Object.freeze([Object.freeze({ id: 1, amount: 250 }), Object.freeze({ id: 2, amount: 50 })]);
const attempt = f => { try { return f(); } catch (e) { return e instanceof TypeError && /read.only|not extensible|Cannot (add|assign|delete)/i.test(e.message) ? 'changed the old list' : e.name + ': ' + e.message; } };
let now = attempt(() => add(old, { id: 3, amount: 9 })); check('add', now, [{ id: 1, amount: 250 }, { id: 2, amount: 50 }, { id: 3, amount: 9 }]);
now = attempt(() => remove(old, 1)); check('remove', now, [{ id: 2, amount: 50 }]);
now = attempt(() => update(old, { id: 2, amount: 75 })); check('update', now, [{ id: 1, amount: 250 }, { id: 2, amount: 75 }]);
check('update returns a new list', now !== old, true);`},
 {title:'Filtered total',task:'Return the total for the chosen category. The category ALL adds up everything. In a component you would just call this while rendering, with no extra state.',
  start:J`const totalFor = (expenses, category) => {
  // your code here
  return 0;
};`,sol:J`const totalFor = (expenses, category) => expenses
  .filter(e => category === 'ALL' || e.category === category)
  .reduce((sum, e) => sum + e.amount, 0);`,tests:J`const some = [{ amount: 250, category: 'FOOD' }, { amount: 15000, category: 'RENT' }, { amount: 50, category: 'FOOD' }];
check('no expenses', totalFor([], 'ALL'), 0);
check('all', totalFor(some, 'ALL'), 15300);
check('only FOOD', totalFor(some, 'FOOD'), 300);
check('nothing in BILLS', totalFor(some, 'BILLS'), 0);`}
],
reactFakes: J`const out = [], check = (n, got, want) => { const f = v => v === undefined ? 'undefined' : JSON.stringify(v), ok = f(got) === f(want); out.push((ok ? 'PASS  ' : 'FAIL  ') + n + (ok ? '' : ': expected ' + f(want) + ', got ' + f(got))); };
const store = {}, localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } }, isLoggedIn = () => !!localStorage.getItem('token');
let last = null; const forget = () => { last = null; }, lastCall = () => { if (!last) throw Error('your code never called fetch'); return last; };
const fetch = async (path, o = {}) => { last = { path, method: o.method || 'GET', body: o.body ?? null, header: k => new Headers(o.headers).get(k) }; return { ok: true, status: 200, json: async () => ({}) }; };
const Navigate = 'Navigate', createElement = (type, props, ...children) => ({ type, props: { ...props, ...(children.length ? { children } : {}) } });`,
exercises: [
 {id:'w1-reverse',week:1,title:'Reverse a string',task:'Return the text backwards. Don’t use StringBuilder.reverse().',
  start:J`static String reverse(String s) {
    // your code here
    return "";
}`,sol:J`static String reverse(String s) {
    char[] c = s.toCharArray();
    int i = 0, j = c.length - 1;
    while (i < j) {
        char t = c[i];
        c[i++] = c[j];
        c[j--] = t;
    }
    return new String(c);
}`,tests:J`check("java", reverse("java"), "avaj");
check("one letter", reverse("a"), "a");
check("empty text", reverse(""), "");
check("with a space", reverse("ab cd"), "dc ba");`},
 {id:'w1-second',week:1,title:'Second largest number',task:'Return the second largest different value, in one loop. If there isn’t one, return Integer.MIN_VALUE.',
  start:J`static int secondLargest(int[] a) {
    // your code here
    return 0;
}`,sol:J`static int secondLargest(int[] a) {
    int first = Integer.MIN_VALUE, second = Integer.MIN_VALUE;
    for (int x : a) {
        if (x > first) { second = first; first = x; }
        else if (x > second && x != first) second = x;
    }
    return second;
}`,tests:J`check("normal", secondLargest(new int[]{4, 9, 1, 7}), 7);
check("repeated maximum", secondLargest(new int[]{4, 9, 1, 9, 7}), 7);
check("negative numbers", secondLargest(new int[]{-5, -2, -9}), -5);
check("all equal", secondLargest(new int[]{3, 3}), Integer.MIN_VALUE);`},
 {id:'w1-bank',week:1,title:'Bank account that refuses to go negative',task:'Finish deposit and withdraw. An amount of 0 or less throws IllegalArgumentException in both. Withdrawing too much throws InsufficientFundsException and leaves the balance alone.',
  start:J`static class InsufficientFundsException extends RuntimeException {
    InsufficientFundsException(String msg) { super(msg); }
}
static class BankAccount {
    private double balance;
    BankAccount(double opening) { balance = opening; }
    double getBalance() { return balance; }

    void deposit(double amount) {
        // your code here
    }
    void withdraw(double amount) {
        // your code here
    }
}`,sol:J`static class InsufficientFundsException extends RuntimeException {
    InsufficientFundsException(String msg) { super(msg); }
}
static class BankAccount {
    private double balance;
    BankAccount(double opening) { balance = opening; }
    double getBalance() { return balance; }

    void deposit(double amount) {
        if (amount <= 0) throw new IllegalArgumentException("Amount must be positive");
        balance += amount;
    }
    void withdraw(double amount) {
        if (amount <= 0) throw new IllegalArgumentException("Amount must be positive");
        if (amount > balance) throw new InsufficientFundsException("Balance is only " + balance);
        balance -= amount;
    }
}`,tests:J`BankAccount acc = new BankAccount(1000);
acc.deposit(500);
check("deposit", acc.getBalance(), 1500.0);
acc.withdraw(200);
check("withdraw", acc.getBalance(), 1300.0);
check("deposit 0", error(() -> acc.deposit(0)), "IllegalArgumentException");
check("deposit a negative amount", error(() -> acc.deposit(-5)), "IllegalArgumentException");
check("withdraw a negative amount", error(() -> acc.withdraw(-100)), "IllegalArgumentException");
check("withdraw too much", error(() -> acc.withdraw(5000)), "InsufficientFundsException");
check("balance unchanged after a failure", acc.getBalance(), 1300.0);
acc.withdraw(1300);
check("withdraw everything", acc.getBalance(), 0.0);`},
 {id:'w1-shapes',week:1,title:'Shapes with an interface',task:'Make Circle and Rectangle implement Shape, then add up the areas without checking which shape is which.',
  start:J`interface Shape { double area(); }

static class Circle {            // make it a Shape
    double r;
    Circle(double r) { this.r = r; }
}
static class Rectangle {         // make it a Shape
    double w, h;
    Rectangle(double w, double h) { this.w = w; this.h = h; }
}
static double totalArea(Object... shapes) {   // change Object to Shape
    // your code here
    return 0;
}`,sol:J`interface Shape { double area(); }

static class Circle implements Shape {
    double r;
    Circle(double r) { this.r = r; }
    public double area() { return Math.PI * r * r; }
}
static class Rectangle implements Shape {
    double w, h;
    Rectangle(double w, double h) { this.w = w; this.h = h; }
    public double area() { return w * h; }
}
static double totalArea(Shape... shapes) {
    double sum = 0;
    for (Shape s : shapes) sum += s.area();
    return sum;
}`,tests:J`check("one rectangle", totalArea(new Rectangle(2, 3)), 6.0);
check("circle + rectangle", Math.round(totalArea(new Circle(1), new Rectangle(2, 3)) * 100), 914L);
check("Circle is a Shape", (Object) new Circle(1) instanceof Shape, true);
check("no shapes", totalArea(), 0.0);`},
 {id:'w2-words',week:2,title:'Count words with a HashMap',task:'Count how often each word appears, ignoring upper and lower case. Return a TreeMap so the keys come out sorted.',
  start:J`static Map<String, Integer> countWords(String text) {
    Map<String, Integer> freq = new TreeMap<>();
    // your code here
    return freq;
}`,sol:J`static Map<String, Integer> countWords(String text) {
    Map<String, Integer> freq = new TreeMap<>();
    for (String w : text.toLowerCase().trim().split("\\s+")) {
        if (!w.isEmpty()) freq.merge(w, 1, Integer::sum);
    }
    return freq;
}`,tests:J`check("simple", countWords("a b a c a"), "{a=3, b=1, c=1}");
check("sorted keys", countWords("zebra kiwi mango apple pear fig"), "{apple=1, fig=1, kiwi=1, mango=1, pear=1, zebra=1}");
check("mixed case", countWords("Java java JAVA"), "{java=3}");
check("extra spaces", countWords("  hi   there "), "{hi=1, there=1}");
check("empty text", countWords(""), "{}");`},
 {id:'w2-equals',week:2,title:'Fix the HashSet that keeps duplicates',task:'Two employees with the same id and name should count as one. Override equals and hashCode.',
  start:J`static class Employee {
    final int id; final String name;
    Employee(int id, String name) { this.id = id; this.name = name; }
    // your code here
}`,sol:J`static class Employee {
    final int id; final String name;
    Employee(int id, String name) { this.id = id; this.name = name; }
    @Override public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Employee e)) return false;
        return id == e.id && Objects.equals(name, e.name);
    }
    @Override public int hashCode() { return Objects.hash(id, name); }
}`,tests:J`Set<Employee> set = new HashSet<>();
set.add(new Employee(1, "Rhea"));
set.add(new Employee(1, "Rhea"));
check("same employee twice", set.size(), 1);
set.add(new Employee(2, "Rhea"));
check("different id", set.size(), 2);
check("contains works", set.contains(new Employee(2, "Rhea")), true);
check("not equal to null", new Employee(1, "Rhea").equals(null), false);`},
 {id:'w2-streams',week:2,title:'Employee report with streams',task:'Finish the three methods using streams, with no loops. Interviewers ask these live.',
  start:J`record Emp(String name, String dept, double salary) {}

static List<String> namesAbove(List<Emp> emps, double min) {      // sorted A to Z
    return List.of();
}
static Map<String, Double> averageByDept(List<Emp> emps) {        // use a TreeMap
    return Map.of();
}
static Optional<Double> secondHighest(List<Emp> emps) {           // different salaries only
    return Optional.empty();
}`,sol:J`record Emp(String name, String dept, double salary) {}

static List<String> namesAbove(List<Emp> emps, double min) {
    return emps.stream().filter(e -> e.salary() > min).map(Emp::name).sorted().toList();
}
static Map<String, Double> averageByDept(List<Emp> emps) {
    return emps.stream().collect(Collectors.groupingBy(
        Emp::dept, TreeMap::new, Collectors.averagingDouble(Emp::salary)));
}
static Optional<Double> secondHighest(List<Emp> emps) {
    return emps.stream().map(Emp::salary).distinct()
        .sorted(Comparator.reverseOrder()).skip(1).findFirst();
}`,tests:J`List<Emp> emps = List.of(new Emp("Rhea", "IT", 90000), new Emp("Amit", "HR", 60000),
    new Emp("Zoya", "IT", 120000), new Emp("Neha", "HR", 65000), new Emp("Dev", "IT", 120000));
check("names above 70000", namesAbove(emps, 70000), "[Dev, Rhea, Zoya]");
check("average by department", averageByDept(emps), "{HR=62500.0, IT=110000.0}");
check("departments sorted", averageByDept(List.of(new Emp("A", "Sales", 1), new Emp("B", "Admin", 2), new Emp("C", "Ops", 3), new Emp("D", "Legal", 4))), "{Admin=2.0, Legal=4.0, Ops=3.0, Sales=1.0}");
check("second highest", secondHighest(emps), Optional.of(90000.0));
check("only one employee", secondHighest(emps.subList(0, 1)), Optional.empty());`},
 {id:'w2-unique',week:2,title:'First letter that doesn’t repeat',task:'Return the first character that appears only once, or \'_\' if there is none.',
  start:J`static char firstUnique(String s) {
    // your code here
    return '?';
}`,sol:J`static char firstUnique(String s) {
    Map<Character, Integer> count = new LinkedHashMap<>();
    for (char c : s.toCharArray()) count.merge(c, 1, Integer::sum);
    for (var e : count.entrySet()) if (e.getValue() == 1) return e.getKey();
    return '_';
}`,tests:J`check("swiss", firstUnique("swiss"), 'w');
check("none", firstUnique("aabb"), '_');
check("last one", firstUnique("aabbc"), 'c');
check("empty text", firstUnique(""), '_');`},
 {id:'w3-di',week:3,title:'Dependency injection without Spring',task:'OrderService creates its own EmailSender, so you can’t test it. Take a MessageSender in the constructor instead. This is exactly what Spring does for you.',
  start:J`interface MessageSender { void send(String to, String text); }

static class EmailSender implements MessageSender {
    public void send(String to, String text) { System.out.println("EMAIL to " + to + ": " + text); }
}
static class OrderService {
    private final MessageSender sender = new EmailSender();   // the problem

    OrderService(MessageSender sender) {
        // your code here
    }
    void placeOrder(String customer) { sender.send(customer, "Order placed"); }
}`,sol:J`interface MessageSender { void send(String to, String text); }

static class EmailSender implements MessageSender {
    public void send(String to, String text) { System.out.println("EMAIL to " + to + ": " + text); }
}
static class OrderService {
    private final MessageSender sender;

    OrderService(MessageSender sender) { this.sender = sender; }
    void placeOrder(String customer) { sender.send(customer, "Order placed"); }
}`,tests:J`List<String> sent = new ArrayList<>();
new OrderService((to, text) -> sent.add(to + "|" + text)).placeOrder("rhea");
check("uses the sender you passed in", sent, "[rhea|Order placed]");`},
 {id:'w3-parens',week:3,title:'Valid parentheses',task:'Return true if every bracket is closed in the right order. Use a stack.',
  start:J`static boolean isValid(String s) {
    // your code here
    return false;
}`,sol:J`static boolean isValid(String s) {
    Deque<Character> stack = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(') stack.push(')');
        else if (c == '[') stack.push(']');
        else if (c == '{') stack.push('}');
        else if (stack.isEmpty() || stack.pop() != c) return false;
    }
    return stack.isEmpty();
}`,tests:J`check("()[]{}", isValid("()[]{}"), true);
check("nested", isValid("{[()]}"), true);
check("wrong order", isValid("([)]"), false);
check("never closed", isValid("(("), false);
check("closed first", isValid(")"), false);
check("empty text", isValid(""), true);`},
 {id:'w4-totals',week:4,title:'Expense totals with BigDecimal',task:'Return the total per category for one user only. Never mix in another user’s expenses. Money is BigDecimal, not double.',
  start:J`enum Category { FOOD, TRAVEL, RENT }
record Expense(long userId, Category category, BigDecimal amount) {}

static Map<Category, BigDecimal> totals(List<Expense> all, long userId) {
    Map<Category, BigDecimal> result = new EnumMap<>(Category.class);
    // your code here
    return result;
}`,sol:J`enum Category { FOOD, TRAVEL, RENT }
record Expense(long userId, Category category, BigDecimal amount) {}

static Map<Category, BigDecimal> totals(List<Expense> all, long userId) {
    Map<Category, BigDecimal> result = new EnumMap<>(Category.class);
    for (Expense e : all) {
        if (e.userId() == userId) result.merge(e.category(), e.amount(), BigDecimal::add);
    }
    return result;
}`,tests:J`List<Expense> all = List.of(
    new Expense(1, Category.FOOD, new BigDecimal("0.10")), new Expense(1, Category.FOOD, new BigDecimal("0.20")),
    new Expense(1, Category.RENT, new BigDecimal("15000")), new Expense(2, Category.FOOD, new BigDecimal("999")));
check("user 1", totals(all, 1), "{FOOD=0.30, RENT=15000}");
check("user 2", totals(all, 2), "{FOOD=999}");
check("user with no expenses", totals(all, 3), "{}");`},
 {id:'w4-search',week:4,title:'Binary search',task:'Return the index of the target in a sorted array, or -1. It must be O(log n).',
  start:J`static int search(int[] a, int target) {
    // your code here
    return -2;
}`,sol:J`static int search(int[] a, int target) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1; else hi = mid - 1;
    }
    return -1;
}`,tests:J`int[] a = {1, 3, 5, 7, 9, 11};
check("middle", search(a, 7), 3);
check("first", search(a, 1), 0);
check("last", search(a, 11), 5);
check("missing", search(a, 4), -1);
check("empty array", search(new int[0], 1), -1);`},
 {id:'w4-list',week:4,title:'Reverse a linked list',task:'Reverse the arrows and return the new first node. Use O(1) extra memory.',
  start:J`static class Node {
    int val; Node next;
    Node(int val, Node next) { this.val = val; this.next = next; }
}
static Node reverse(Node head) {
    // your code here
    return head;
}
static String show(Node n) { String s = ""; for (; n != null; n = n.next) s += n.val + " "; return s.trim(); }`,sol:J`static class Node {
    int val; Node next;
    Node(int val, Node next) { this.val = val; this.next = next; }
}
static Node reverse(Node head) {
    Node prev = null;
    while (head != null) {
        Node next = head.next;
        head.next = prev;
        prev = head;
        head = next;
    }
    return prev;
}
static String show(Node n) { String s = ""; for (; n != null; n = n.next) s += n.val + " "; return s.trim(); }`,tests:J`check("three nodes", show(reverse(new Node(1, new Node(2, new Node(3, null))))), "3 2 1");
check("two nodes", show(reverse(new Node(1, new Node(2, null)))), "2 1");
check("empty list", show(reverse(null)), "");`},
 {id:'w6-tree',week:6,title:'Tree depth and level order',task:'Return the depth of the tree, and its values level by level.',
  start:J`static class Tree {
    int val; Tree left, right;
    Tree(int val, Tree left, Tree right) { this.val = val; this.left = left; this.right = right; }
}
static int depth(Tree t) {
    // your code here
    return -1;
}
static List<List<Integer>> levels(Tree t) {
    // your code here
    return null;
}`,sol:J`static class Tree {
    int val; Tree left, right;
    Tree(int val, Tree left, Tree right) { this.val = val; this.left = left; this.right = right; }
}
static int depth(Tree t) {
    return t == null ? 0 : 1 + Math.max(depth(t.left), depth(t.right));
}
static List<List<Integer>> levels(Tree t) {
    List<List<Integer>> out = new ArrayList<>();
    if (t == null) return out;
    Queue<Tree> q = new ArrayDeque<>();
    q.offer(t);
    while (!q.isEmpty()) {
        List<Integer> level = new ArrayList<>();
        for (int n = q.size(); n > 0; n--) {
            Tree cur = q.poll();
            level.add(cur.val);
            if (cur.left != null) q.offer(cur.left);
            if (cur.right != null) q.offer(cur.right);
        }
        out.add(level);
    }
    return out;
}`,tests:J`Tree t = new Tree(1, new Tree(2, new Tree(4, null, null), null), new Tree(3, null, null));
check("depth", depth(t), 3);
check("depth of an empty tree", depth(null), 0);
check("levels", levels(t), "[[1], [2, 3], [4]]");
check("levels of an empty tree", levels(null), "[]");`},
 {id:'w6-islands',week:6,title:'Number of islands',task:'Count the groups of 1s joined up, down, left or right.',
  start:J`static int islands(String... rows) {
    char[][] g = new char[rows.length][];
    for (int i = 0; i < rows.length; i++) g[i] = rows[i].toCharArray();
    // your code here
    return -1;
}`,sol:J`static int islands(String... rows) {
    char[][] g = new char[rows.length][];
    for (int i = 0; i < rows.length; i++) g[i] = rows[i].toCharArray();
    int count = 0;
    for (int r = 0; r < g.length; r++)
        for (int c = 0; c < g[r].length; c++)
            if (g[r][c] == '1') { count++; sink(g, r, c); }
    return count;
}
static void sink(char[][] g, int r, int c) {
    if (r < 0 || c < 0 || r >= g.length || c >= g[r].length || g[r][c] != '1') return;
    g[r][c] = '0';
    sink(g, r + 1, c); sink(g, r - 1, c); sink(g, r, c + 1); sink(g, r, c - 1);
}`,tests:J`check("three islands", islands("11000", "11000", "00100", "00011"), 3);
check("one island", islands("111", "010"), 1);
check("diagonals don't join", islands("10", "01"), 2);
check("only water", islands("00"), 0);`},
 {id:'w6-kth',week:6,title:'Kth largest with a heap',task:'Return the kth largest number. Keep only k numbers in a PriorityQueue.',
  start:J`static int kthLargest(int[] nums, int k) {
    // your code here
    return 0;
}`,sol:J`static int kthLargest(int[] nums, int k) {
    PriorityQueue<Integer> heap = new PriorityQueue<>();
    for (int n : nums) {
        heap.offer(n);
        if (heap.size() > k) heap.poll();
    }
    return heap.peek();
}`,tests:J`check("2nd largest", kthLargest(new int[]{3, 2, 1, 5, 6, 4}, 2), 5);
check("repeats count", kthLargest(new int[]{3, 2, 3, 1, 2, 4, 5, 5, 6}, 4), 4);
check("largest", kthLargest(new int[]{7}, 1), 7);`},
 {id:'w7-counter',week:7,title:'Make the counter thread-safe',task:'Four threads add 100,000 each, so the answer must be 400000. Run the starter first and watch it lose updates.',
  start:J`static class Counter {
    private int count = 0;
    void increment() { count++; }      // not safe
    int get() { return count; }
}`,sol:J`static class Counter {
    private final AtomicInteger count = new AtomicInteger();
    void increment() { count.incrementAndGet(); }
    int get() { return count.get(); }
}`,tests:J`Counter counter = new Counter();
Thread[] threads = new Thread[4];
for (int i = 0; i < threads.length; i++) {
    threads[i] = new Thread(() -> { for (int j = 0; j < 100_000; j++) counter.increment(); });
    threads[i].start();
}
for (Thread t : threads) t.join();
check("4 threads x 100000", counter.get(), 400000);`},
 {id:'w7-singleton',week:7,title:'Singleton and Builder',task:'Make Config allow one object only. Then finish the User builder.',
  start:J`static class Config {
    static Config getInstance() {
        // your code here
        return new Config();
    }
}
static class User {
    final String name, city;
    private User(String name, String city) { this.name = name; this.city = city; }
    static Builder builder() { return new Builder(); }
    static class Builder {
        private String name, city;
        Builder name(String v) { return this; }    // your code here
        Builder city(String v) { return this; }    // your code here
        User build() { return new User(name, city); }
    }
}`,sol:J`static class Config {
    private Config() {}
    private static class Holder { static final Config INSTANCE = new Config(); }
    static Config getInstance() { return Holder.INSTANCE; }
}
static class User {
    final String name, city;
    private User(String name, String city) { this.name = name; this.city = city; }
    static Builder builder() { return new Builder(); }
    static class Builder {
        private String name, city;
        Builder name(String v) { this.name = v; return this; }
        Builder city(String v) { this.city = v; return this; }
        User build() { return new User(name, city); }
    }
}`,tests:J`check("one Config object", Config.getInstance() == Config.getInstance(), true);
check("private constructor", java.lang.reflect.Modifier.isPrivate(Config.class.getDeclaredConstructors()[0].getModifiers()), true);
User u = User.builder().name("Rhea").city("Pune").build();
check("name", u.name, "Rhea");
check("city", u.city, "Pune");`},
 {id:'w8-window',week:8,title:'Mock round: longest substring without repeats',task:'Set a 25-minute timer and talk while you type. Return the length of the longest part of the text with no repeated character.',
  start:J`static int longest(String s) {
    // your code here
    return -1;
}`,sol:J`static int longest(String s) {
    Map<Character, Integer> last = new HashMap<>();
    int best = 0, left = 0;
    for (int right = 0; right < s.length(); right++) {
        char c = s.charAt(right);
        if (last.containsKey(c)) left = Math.max(left, last.get(c) + 1);
        last.put(c, right);
        best = Math.max(best, right - left + 1);
    }
    return best;
}`,tests:J`check("abcabcbb", longest("abcabcbb"), 3);
check("bbbbb", longest("bbbbb"), 1);
check("pwwkew", longest("pwwkew"), 3);
check("abba", longest("abba"), 2);
check("empty text", longest(""), 0);`},
 {id:'w8-coins',week:8,title:'Mock round: coin change',task:'Return the fewest coins that make the amount, or -1 if it can’t be made. Each coin can be used many times.',
  start:J`static int coinChange(int[] coins, int amount) {
    // your code here
    return -2;
}`,sol:J`static int coinChange(int[] coins, int amount) {
    int[] best = new int[amount + 1];
    Arrays.fill(best, amount + 1);
    best[0] = 0;
    for (int a = 1; a <= amount; a++)
        for (int c : coins)
            if (c <= a) best[a] = Math.min(best[a], best[a - c] + 1);
    return best[amount] > amount ? -1 : best[amount];
}`,tests:J`check("11 from 1, 2, 5", coinChange(new int[]{1, 2, 5}, 11), 3);
check("impossible", coinChange(new int[]{2}, 3), -1);
check("amount 0", coinChange(new int[]{1}, 0), 0);
check("greedy fails here", coinChange(new int[]{1, 3, 4}, 6), 2);`}
],
wrap(code, tests, title = '') { const ind = s => s.split('\n').map(l => l ? '    ' + l : l).join('\n'); return `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.*;
import java.util.stream.*;
import java.math.BigDecimal;

public class Main {

    // ---------- your code ----------
${ind(code)}

    // ---------- tests (don't change) ----------
    public static void main(String[] args) throws Exception {
        System.out.println("${title}");
${ind(ind(tests))}
        System.out.println(failed == 0 ? "ALL PASSED" : failed + " FAILED");
    }

    static int failed = 0;
    static void check(String name, Object got, Object want) {
        boolean ok = String.valueOf(got).equals(String.valueOf(want));
        if (!ok) failed++;
        System.out.println((ok ? "PASS  " : "FAIL  ") + name + (ok ? "" : ": expected " + want + ", got " + got));
    }
    static String error(Runnable r) {
        try { r.run(); return "no exception"; } catch (Exception e) { return e.getClass().getSimpleName(); }
    }
}
`; }
};})();
