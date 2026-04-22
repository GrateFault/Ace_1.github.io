---
title: XXE漏洞学习
date: 2026-04-22 19:00:00
description: 从 XML 基础、DTD 与实体到 Pikachu 靶场演示，系统梳理 XXE 漏洞的成因、利用方式与修复思路。
tags:
  - Web安全
  - XXE
categories:
  - 漏洞学习
---

本文从 XML 与 DTD 基础出发，结合 Pikachu 靶场演示 XXE 的触发过程、利用方式和修复思路，适合作为入门梳理材料。

<!-- more -->

## 1. XML 基础

### 1.1 XML 基本结构

先看一个最简单的 XML 例子：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<user>
    <name>alice</name>
    <age>20</age>
</user>
```

- `<?xml version="1.0" encoding="UTF-8"?>` —— XML 声明，说明版本和编码。
- `<user>` —— 根标签（也叫根节点），整个文档必须有且只有一个根节点。
- `<name>alice</name>` —— 子标签，表示名字字段，值为 `alice`。
- `<age>20</age>` —— 子标签，表示年龄字段，值为 `20`。

XML 全称是 **Extensible Markup Language**，可扩展标记语言。

它的核心作用不是做网页，而是**描述结构化数据**。

### 1.2 适用场景

XML 常用于**配置文件**、**数据交换**等场景。下面通过两个例子说明。

- **例子 1：配置文件**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<config>
    <database>
        <host>127.0.0.1</host>
        <port>3306</port>
        <username>root</username>
        <password>123456</password>
    </database>
    <server>
        <port>8080</port>
    </server>
</config>
```

这里 `database` 标签明确了数据库地址、端口、账号和密码，`server` 标签指定了服务端口。

层层递进，结构清晰。

- **例子 2：数据交换**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<user>
    <id>1001</id>
    <name>Alice</name>
    <email>alice@example.com</email>
</user>
```

根标签 `<user>` 内嵌套了 `<id>`、`<name>`、`<email>` 三个子元素，分别存储用户编号、姓名和邮箱

适合系统间的数据交换。

## 2.**DTD与实体**

### 2.1DTD基础

DTD 全称是 Document Type Definition，文档类型定义。

可以把它理解成 XML 的规则说明书。

XML 负责把数据写出来，DTD 负责规定数据应该怎么写

为什么非要有个规则说明书？

假设有两个系统在传数据，A 系统希望收到这样一个用户信息

```xml
<user>
    <name>Alice</name>
    <age>20</age>
</user>
```

结果 B 系统随手写成了这样：

```xml
<user>
    <nickname>Alice</nickname>
    <abc>20</abc>
</user>
```

这时候 A 系统的代码可能就懵了：name 在哪？age 在哪？

nickname和abc这俩字段我没见过啊。

程序轻则报错，重则直接崩溃。

**所以，DTD 最基础的作用就是提前约定好 XML 的结构，让双方都按同一套规则来写**

DTD 一般写在哪里？

有两种方式：

1. 写在 XML 文件里面，这叫 **内部 DTD**
2. 单独放在 XML 文件外面，这叫 **外部 DTD**

先看内部 DTD：

```xml
<!-- 内部 DTD 示例 -->
<?xml version="1.0"?>
<!DOCTYPE user [                   
    <!ELEMENT user (name, age)>     
    <!ELEMENT name (#PCDATA)>       
    <!ELEMENT age (#PCDATA)>       
]>
<user>
    <name>Alice</name>
    <age>20</age>
</user>
```

这里的 `<!DOCTYPE user [ ... ]>`，可以把它理解成：

下面要开始声明这个 XML 文档的规则了，根元素叫 `user`

`<!ELEMENT>`，元素规则声明，用途是定义元素规则。

第一行：

```xml
<!ELEMENT user (name, age)>
```

表示 `user` 元素下面只能按顺序出现 `name` 和 `age`这两个字段

后两行：

```
<!ELEMENT name (#PCDATA)>
<!ELEMENT age (#PCDATA)>
```

表示 `name` 和 `age` 字段内的数据类型只能是普通文本

接着看外部 DTD

有时候规则不想直接写在 XML 里，而是单独存成一个 `.dtd` 文件。

比如有一个 `user.dtd` 文件，内容是：

```xml
<!ELEMENT user (name, age)>
<!ELEMENT name (#PCDATA)>
<!ELEMENT age (#PCDATA)>
```

然后 XML 里这样引用它：

```xml
<?xml version="1.0"?>
<!DOCTYPE user SYSTEM "user.dtd">
<user>
    <name>Alice</name>
    <age>20</age>
</user>
```

`<!DOCTYPE user SYSTEM "user.dtd">`这里出现了一个关键字：`SYSTEM`，即系统标识符

在 DTD 语法里，它的作用是告诉xml解析器：

**DTD 不在当前文档里，你去外部位置把它拿过来。**

这个位置可以是什么？

可以是当前目录下的文件：`SYSTEM "user.dtd"`

也可以是本地绝对路径：`SYSTEM "file:///C:/dtd/user.dtd"`

甚至可以是远程 URL：`SYSTEM "http://example.com/user.dtd"`

因为这个 `SYSTEM` 关键字允许解析器去‘外面’拿东西

如果攻击者能控制这个引号里的地址

他是不是就能让解析器去读取服务器上的敏感文件 或者去访问一个恶意的远程服务器？ 

这就是 XXE 漏洞的核心思路，即外部实体注入，而‘外部’两个字，就是靠 `SYSTEM` 关键字来指路的。

### 2.2实体

前面已经说明，DTD 里可以写 `<!ELEMENT ...>`，它是**元素声明**，用来规定 XML 的结构。

但 DTD 里还有另一类声明，叫 **实体声明**，写法是 `<!ENTITY ...>`。

它的用处是：给一段需要复用的内容，先起一个名字。

例如：

```xml
<?xml version="1.0"?>
<!DOCTYPE 文档 [
    <!ENTITY 版权声明 "© 2015-2026 XX科技有限公司。保留所有权利。">
]>
<文档>
    <页脚>&版权声明;</页脚>
</文档>
```

这里给这段详细的版权文本信息，定义了一个名为 `版权声明` 的实体。

以后在 XML 文档里，如果要用这段版权文字

就不用每次都把整段长文本再写一遍，直接引用这个短的实体就行

这里的：`&版权声明;`就是在**引用实体**。

解析器看到它之后，会把它替换成前面定义好的那段内容。

解析后效果是：

```xml
<文档>
    <页脚>© 2015-2026 XX科技有限公司。保留所有权利。</页脚>
</文档>
```

那为什么要用实体声明？

一是为了方便的复用长文本，不用每次都重写。

二是方便统一修改，比如以后版权年份变了，只需要改实体定义这一处，引用此实体的地方都会跟着变。

上面提到的版权声明实体是直接写在xml文档里的，即**内部实体**。

那如果实体的内容，不是直接写死在文档里，而是让解析器去文档外面取，就叫 **外部实体**。

例如：

```
<!ENTITY xxe SYSTEM "file:///etc/passwd">
```

它的意思是，实体 `xxe` 的内容来自外部资源 `/etc/passwd`。

如果后面写 `&xxe;`，解析器就可能去读取这个资源。

## 3.**XXE 漏洞原理**

### 3.1漏洞定义

XXE 全称是 **XML External Entity Injection**，即**XML 外部实体注入漏洞**

应用在解析 XML 的时候，如果允许解析外部实体

而攻击者又能控制 XML 内容，就可能让服务器去读取本地文件、访问外部资源，甚至辅助完成进一步攻击。

### 3.2漏洞产生原因

XXE 漏洞产生的根因

是开发者在服务端写 XML 解析代码时，没有把危险能力关掉。

这是一段有漏洞风险的Java代码：

```java
String xml = requestBody;

DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
DocumentBuilder builder = factory.newDocumentBuilder();
Document doc = builder.parse(new InputSource(new StringReader(xml)));
```

这里面问题出在这

```java
DocumentBuilderFactory.newInstance()
```

在 Java 的很多旧版本或者默认配置中，这个工厂生产出来的解析器**默认是把“外部实体解析”这个开关打开的**。

这里再来看看 **PHP 里是怎么写出 XXE 漏洞的**

这是一段有漏洞风险的php代码：

```
// Pikachu 靶场 xxe 关卡漏洞代码示例
$xml = $_POST['xml'];
// 这里多了一个参数 LIBXML_NOENT
$data = simplexml_load_string($xml, 'SimpleXMLElement', LIBXML_NOENT);
echo $data;
```

问题出在

开发者用了 `LIBXML_NOENT` 参数，强行打开了外部实体解析的危险开关。

不管是哪种语言，本质上都是**解析器开启了“外部实体加载”功能**。

攻击者只要在提交的 XML 里写上一段包含 `SYSTEM` 的外部实体声明

服务端这台机器就会被当作攻击者的跳板

去读取自己本地的敏感文件，或者向任意网址发起请求

### 3.3 漏洞利用方式

这里用Pikachu靶场做演示

![QQ20260422-205135](XXE漏洞学习/QQ20260422-205135.png)

先提交一段**正常的、符合XML格式的数据**，看看服务器会不会把输入的内容解析并显示出来。

用下面这段 XML
BP抓包改包进行URL编码后重放

```
<?xml version = "1.0"?>
<!DOCTYPE note [
  <!ENTITY hacker "Gwen">
]>
<name>&hacker;</name>
```

如图所示，页面下方的回显区域显示了解析后的内容

![正常回显](XXE漏洞学习/normal-echo.png)

说明 **服务器对 XML 进行了解析**

接下来看看能不能让服务器替我们做点“额外”的事情。

使用下面这段**恶意的 XML**

```
<?xml version = "1.0"?>
<!DOCTYPE note [
  <!ENTITY xxe SYSTEM "file:///C:/windows/win.ini">
]>
<name>&xxe;</name>
```

如图所示，页面下方的回显区域显示了**win.ini 文件内容**

敏感文件成功被攻击者获取

![读取 win.ini](XXE漏洞学习/winini-read.png)

### 3.4 漏洞修复方案

不管是 Java 还是 PHP，核心思路都是关闭 **XML 解析器里那个“解析外部实体”的危险开关**

下面是 Java 的修复 Diff，用 `+` 表示新增的安全配置：

```java
  String xml = requestBody;

  DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
+ 
+ // ===== 安全加固：彻底禁用外部实体解析 =====
+ factory.setFeature("http://xml.org/sax/features/external-general-entities", false);
+ factory.setFeature("http://xml.org/sax/features/external-parameter-entities", false);
+ factory.setFeature("http://apache.org/xml/features/nonvalidating/load-external-dtd", false);
+ factory.setXIncludeAware(false);
+ factory.setExpandEntityReferences(false);
+ // ========================================
+ 
  DocumentBuilder builder = factory.newDocumentBuilder();
  Document doc = builder.parse(new InputSource(new StringReader(xml)));
```

**解释一下这几行配置：**

- `setFeature("...external-general-entities", false)`：禁用外部普通实体，就是不让它读 `file://` 或者 `http://`。
- `setFeature("...external-parameter-entities", false)`：禁用外部参数实体
- `setFeature("...load-external-dtd", false)`：连外部的 DTD 文件都不让加载

这样一来

就算攻击者在 XML 里写了 `<!ENTITY xxe SYSTEM "file:///etc/passwd">`，解析器连看都不看，直接忽略。

再来看 PHP，比较简单，直接把`LIBXML_NOENT`这个危险参数给删掉或置空即可起到防御效果

```xml
  $xml = $_POST['xml'];
+ 
+ $data = simplexml_load_string($xml, 'SimpleXMLElement', 0);
+ // ========================================================
  echo $data;
```
