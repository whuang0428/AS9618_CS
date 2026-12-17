// Teaching paraphrases keyed to printed sub-questions. The official MS controls credit.
// An empty reference denotes a syllabus-only explanation, never a past-paper attribution.
const point = (ref, en, zh) => ({en, zh, ref: ref ? '9618/' + ref : ''});

export const evidence = {
  'S9.01': [
    point('23/S/23 Q7(a)(i)',
      'Remove unnecessary details and retain only the essential information needed to solve a problem.',
      '问目的时，按题目任务筛选信息。删去无关细节和只保留必要信息是本题同一分的两种答法。'),
    point('21/S/24 Q7(a)(i)',
      'It makes the solution easier to design and implement.',
      '问好处时，写出对设计或实现的帮助。此题给 1 分。'),
    point('22/S/23 Q7(a)(i)',
      'For each field you keep, say exactly how the module uses it.',
      '信息与用途配对。每组必须同时答对字段和保留理由，本小问最多 3 分。'),
    point('22/S/23 Q7(a)(ii)',
      'For each field you omit, identify the operation this task does not perform.',
      '每个排除项与理由配对得分，最多 2 分。若按品类偏好筛选，订单历史可省。若按已购产品推荐，订单历史可保留，前后理由须一致。')
  ],
  'S9.02': [
    point('22/S/24 Q7(a)',
      'Give each sub-task a meaningful module name and describe its one distinct job.',
      '模块名配职责。用动词写出具体处理，避免三个模块都只写处理数据。'),
    point('22/S/24 Q8(a)',
      'Separate stages let you test an intermediate result and locate the stage that failed.',
      '把便于测试落实到逐段核查中间结果。本题把分解理由与分阶段的好处分开给分。')
  ],
  'S9.03': [
    point('',
      'An algorithm is a sequence of precisely defined steps that solves a problem.',
      '按考纲编写。请学生把目标拆成可以按顺序执行的操作，用新输入检验能否重现结果。')
  ],
  'S9.04': [
    point('22/W/23 Q1(a)',
      'Choose a name that reveals the purpose and a data type that can hold the permitted values.',
      '名称和类型按行配对。先判断实际用途，再判断可能取值。'),
    point('22/S/24 Q1(c)',
      'In an identifier table, state what each variable stores. Give its initial value when requested.',
      '先识别标识符表。用途、示例值或初值按题目要求填写，示例值与类型分开。')
  ],
  'S9.05': [
    point('23/S/23 Q1(d)',
      'Classify every operation. Joining two strings before displaying them involves processing and output.',
      '同一句可兼有多个功能。读文件属于输入，写文件属于输出，拼接文本还涉及处理。'),
    point('23/W/24 Q2(a)',
      'Read each value inside the loop. Display a single final result after the loop.',
      '提示与输入都要重复执行，最终总数只输出一次。这道综合题也检查循环和选择。')
  ],
  'S9.06': [
    point('21/W/23 Q2(b)',
      'A loop repeats instructions. A selection decides whether a block runs.',
      '说出控制结构，区分重复次数与决定当前值是否需要处理的判断。'),
    point('23/W/24 Q2(a)',
      'Initialise the total once. Read every item but update the total only when the condition holds.',
      '纸上圈出一次执行、每轮执行和满足条件才执行的三类语句。')
  ],
  'S9.07': [
    point('22/W/23 Q2(a)',
      'Give each decision two labelled paths. Show the new input on the return path and the final output on exit.',
      '画图时区分开始收集与停止收集。每条回路都要能再次取得输入。'),
    point('21/S/23 Q2(a)',
      'Preserve the specified prompts, identifiers and repetition count when translating a design.',
      '把原始要求逐条勾回代码或图示，核对输入、初值、重复次数和输出位置。')
  ],
  'S9.08': [
    point('22/S/25 Q2(a)',
      'Break a task into increasingly precise steps until each step can be written in code.',
      '既要写出增加细节，也要说明何时结束细化。'),
    point('21/W/23 Q2(a)',
      'State what starts at zero, what is read, which values qualify, and exactly when repetition ends.',
      '按题目指定形式用文字细化，特别核对上下界、两次输入之间的处理和重复次数。'),
    point('21/S/23 Q3(b)',
      'Choose one band from the original amount before discarding a fractional part for multiplication.',
      '先按原值分档，再取整参与运算。用刚超过端点的小数检测顺序。')
  ],
  'S9.09': [
    point('21/W/23 Q4(b)',
      'Group alternatives with OR before combining them with a separate requirement using AND.',
      '先确定哪些条件任选其一，再把共同限制作用于整组。用只满足第二个分支的输入检验。'),
    point('23/W/23 Q4(b)',
      'When merging a strict comparison with equality, keep the operand order and include the boundary.',
      '合并严格比较与相等条件时，特别检查操作数的次序和等号。'),
    point('21/S/23 Q1(c)(ii)',
      'A Boolean value OR its complement is always TRUE. Simplify that part before applying NOT.',
      '对括号内的恒真式先化简，再按原结构处理取反。')
  ],
  'S10.01': [
    point('22/S/23 Q1(c)',
      'A yes/no flag needs BOOLEAN, a fractional amount needs REAL and a text label needs STRING.',
      '先判断用途。状态标签可能是文字，只有两个真假结果的标志才用布尔型。'),
    point('23/W/23 Q1(a)',
      'Use the type of the result. Division with / gives a REAL, while a quoted expression is text.',
      '看引号和运算符。算式的结果类型与表示算式的字符串不同。')
  ],
  'S10.02': [
    point('21/S/23 Q3(a)(i)',
      'A record groups related fields of different types under one identifier for a single entity.',
      '记录指向同一实体。分开写关联字段、不同类型和统一名称。'),
    point('22/S/24 Q3(a)(i)',
      'Give the record type a name. Declare each field with its type between TYPE and ENDTYPE.',
      '先核对记录类型名称和首尾，再逐个核对字段名与数据类型。')
  ],
  'S10.03': [
    point('23/S/23 Q1(a)',
      'Each dimension contains upper bound − lower bound + 1 positions. Multiply the lengths to count cells.',
      '下标数量决定维数。每维都含两个端点，算完各维长度再相乘。')
  ],
  'S10.04': [
    point('22/S/24 Q3(b)',
      'An array lets one loop access many records by index, reducing repeated code.',
      '把共用名称、下标访问与简化程序联系起来。若为记录数组，再指出如何取字段。'),
    point('22/S/23 Q2(c)',
      'Store values in the required order so the calculated index selects the matching entry.',
      '查找表先核对编号起点和存储顺序，再把计算结果用作下标。')
  ],
  'S10.05': [
    point('22/W/24 Q2(b)(i)',
      'Declare both index ranges and the element type. Match each subscript to its dimension.',
      '按每一维的用途检查上下界。表格中的第几项与每项中的第几个字段不能互换。'),
    point('21/S/23 Q6',
      'Reset a per-group total before the inner loop. Visit every member, then use the completed total.',
      '让学生在两层循环之间写出每组的初值，再检查内层是否只累计符合条件的单元格。')
  ],
  'S10.06': [
    point('21/W/25 Q5(a)(iii)',
      'To keep the first match, update the position only while it still holds the not-found marker.',
      '用重复目标测试首次命中。若继续遍历，后续命中不能覆盖首次位置。'),
    point('21/S/25 Q6(b)',
      'Compare adjacent keys and swap whole rows. Shrink the pass boundary and stop after a pass with no swaps.',
      '最后一次比较不能越界。逐轮复位交换标志，交换两列并缩短范围。本题 9 个可给分点，最高 8 分。')
  ],
  'S10.07': [
    point('23/S/23 Q3(b)(i)',
      'A file keeps data after the program ends so the next run can restore it.',
      '把持久保存与下次运行恢复联系起来，说明为什么程序结束后仍需要文件。'),
    point('22/S/23 Q3(b)',
      'Check EOF before each read. Stop early if the operation receiving the line fails.',
      '输入耗尽和接收失败都可能结束读入。跟踪出错后有没有多读一行。'),
    point('22/S/24 Q8(c)',
      'Use APPEND to preserve the destination. Store each returned string before applying the next operation.',
      '先确认原内容应保留。检查两次返回值的接收顺序、过滤空行、计数以及关闭两个文件。')
  ],
  'S10.08': [
    point('',
      'An abstract data type defines a collection of data and the operations allowed on it.',
      '按考纲编写。用一种操作和一种可用数据让学生解释抽象数据类型，再讨论具体存储方式。')
  ],
  'S10.09': [
    point('22/W/23 Q8(c)(ii)',
      'Choose a queue when items must leave in the same order in which they arrived.',
      '把题目需要的服务次序与先进先出联系起来。原小问只需选择结构。'),
    point('22/W/23 Q8(c)(i)',
      'If several items wait in a stack, removing the newest first can reverse their arrival order.',
      '写出触发问题的条件、后进先出的机制及顺序变化对应用的影响。')
  ],
  'S10.10': [
    point('21/W/23 Q3(b)',
      'If the stack is full, return FALSE. Otherwise advance Top to the next cell, store the value there and return TRUE.',
      '本题栈顶指向最后一个已占用位置。栈满时保留原状态，两条路径都要交代返回值。'),
    point('22/S/23 Q3(a)(i)',
      'Check capacity, advance the rear pointer and store the item there. Wrap from the last index to the first.',
      '先判断是否已满。按题设队尾的定义移动和写入，在末端换回首格。'),
    point('22/W/23 Q3(b)',
      'Save the next free position. Link the new node to the old successor and redirect its predecessor.',
      '覆盖指针前先保住空闲链和原后继。最后从表头走一次，确认后续节点仍可达。'),
    point('23/W/24 Q3(c)',
      'Start at the head. Test for the null pointer before accessing data, then follow the stored link.',
      '沿指针访问节点，先查空指针。数组里的下一格不一定是逻辑后继。')
  ],
  'S11.01': [
    point('22/S/24 Q2(b)',
      'Follow the flowchart back to its tests. Refresh the status each pass and reset all three ports in the inner loop.',
      '先沿回边圈出两个循环。外层更新状态，内层逐一调用三个端口的复位过程。'),
    point('21/S/25 Q3',
      'Generate the target once. Read a new guess each time, give the appropriate hint and stop on a match.',
      '圈出只能执行一次的语句。目标放在循环外，读入、比较和提示放在循环内。')
  ],
  'S11.02': [
    point('22/S/23 Q1(a)(ii)',
      'A named constant lets you change a price in one place. All calculations then use the same new price.',
      '解释常量的好处时，把一处修改与各处价格一致联系起来。'),
    point('21/S/24 Q1(b)',
      'Evaluate MOD as a remainder. For joined strings, calculate the total length before testing the limit.',
      '逐行写出运算后的值和类型。余数是数值，与上限比较后才得到布尔值。')
  ],
  'S11.03': [
    point('23/S/24 Q1(b)',
      'In MID(Text, Start, Length), count from position 1. The third argument gives the number of characters.',
      '给字符逐一编号。从起点数指定个数，避免把第三个参数读成终点。'),
    point('23/S/23 Q2(a)',
      'Read the library description. Compare the weekday value with the index assigned to the required day.',
      '先查题目给出的星期编号，再写函数调用和比较式。'),
    point('21/S/25 Q3',
      'For an integer from 1 to 100 inclusive, use INT(RAND(100)) + 1.',
      '先算出取整后的范围为 0 至 99，再整体加一。检查两个端点都可产生。')
  ],
  'S11.04': [
    point('21/W/23 Q1(c)',
      'List the possible input values. If the named cases cover all of them, OTHERWISE can never run.',
      '用题干限定的输入范围证明默认分支不可达。'),
    point('21/S/24 Q5(b)(i)',
      'Use OTHERWISE for unrecognised values and pass the offending value to the error procedure.',
      '先找出未覆盖的输入，再写带实参的错误处理调用。')
  ],
  'S11.05': [
    point('22/W/23 Q2(b)',
      'Choose a condition-controlled loop when the number of inputs is unknown. Identify the value that ends input.',
      '先说读入次数未知及终止值，再据首次测试的位置选用 WHILE 或 REPEAT。'),
    point('23/S/24 Q5(a)',
      'Use FOR when the number of repetitions is known before the loop starts.',
      '指出题干中能预先确定次数的量，补全选择计数循环的理由。')
  ],
  'S11.06': [
    point('23/S/24 Q7(a)(ii)',
      'With BYREF an assignment changes the caller’s variable. With BYVAL it changes only the local copy.',
      '两次调用分别追踪形参和调用者的变量。返回时对照原变量是否被改写。'),
    point('21/W/23 Q6(b)',
      'A new local buffer is created on each call, so it loses the text stored by the previous call.',
      '把局部变量的生存期与第二次调用时丢失文本联系起来。')
  ],
  'S11.07': [
    point('22/S/23 Q4',
      'Return an INTEGER. Start at zero, inspect every character and count exact matches. Return the count after the loop.',
      '先写函数头。计数器在循环前清零，匹配才加一，完整扫描后返回。'),
    point('22/S/23 Q8(a)',
      'Check the length before extracting fields. Return FALSE on a failed test and TRUE only after all checks pass.',
      '先挡住过短输入，按字段验证字符和范围。用末位错误的数据检查是否过早返回成功。')
  ],
  'S11.08': [
    point('23/S/25 Q6(b)',
      'Derive each header from its interface. Type each input, use BYREF for a procedure output and specify the function result type.',
      '从参数方向推导过程头。过程写回文本用引用参数，布尔函数用 RETURNS 指明类型。'),
    point('23/W/25 Q1(b)(ii)',
      'Identify the formal parameter inside the brackets and the return type after RETURNS.',
      '要求指出参数时写形参名，要求指出结果类型时写 BOOLEAN。')
  ],
  'S11.09': [
    point('21/S/23 Q8(e)',
      'In an ascending file, stop when the key exceeds the target. Every later key must also be too large.',
      '写清有序这一前提、提前退出条件以及后面不可能命中的理由。'),
    point('23/S/24 Q5(b)',
      'Both calls here give the same results on every pass. Compute them before the loop and reuse the stored values.',
      '先论证本题中实参不变且结果相同，再把调用移到循环前。随机函数不适用这条优化。')
  ],
  'S12.01': [
    point('21/S/23 Q5(a)(i)',
      'With waterfall, customers see working software late. A changed requirement may force the team to repeat earlier design work.',
      '用交付时间解释客户何时才能发现问题，补充需求改变后要返工的具体阶段。'),
    point('21/W/24 Q5(a)',
      'Match each activity to its purpose. Interviews establish requirements during analysis. File layouts belong to design.',
      '先判断活动产生什么结果。访谈得到需求，文件布局是设计成果，适应硬件变更属于维护。')
  ],
  'S12.02': [
    point('21/S/23 Q7(b)(ii)',
      'Connect each caller to its modules. Label each parameter and show its direction. Mark the conditional call with a diamond.',
      '先画调用层次，再逐项核对参数名和方向。条件调用处补选择菱形。'),
    point('23/W/23 Q7(a)',
      'Name the calling module and list the three calls in order. State which sequence repeats.',
      '读出重复符号覆盖的范围。按图逐个写出被调用的模块名。')
  ],
  'S12.03': [
    point('22/S/23 Q7(b)',
      'Label each state and draw the event on its directed transition. Draw a self-loop when the event leaves the state unchanged.',
      '逐项核对起点、事件和终点。状态不变但有事件时仍要画自环。'),
    point('22/S/24 Q7(b)(i)',
      'For each input, record the output and next state. A self-loop can produce output even though the state stays the same.',
      '把上一行的终态作为下一行起点。区分没有输出与状态未改变。')
  ],
  'S12.04': [
    point('21/S/23 Q1(a)',
      'Set a breakpoint near the fault. Step through the statements and watch for the first value that differs from your prediction.',
      '让学生先算出期望值，再用断点、单步和监视窗口定位第一次偏离预期的语句。'),
    point('23/S/23 Q1(b)',
      'Cite the faulty line. A loop from 0 to 49 uses an invalid first index for a dimension declared from 1 to 50.',
      '逐维对照声明与循环。第二维下标 0 越界，指出相关行号及原因。')
  ],
  'S12.05': [
    point('21/S/23 Q5(b)',
      'In beta testing, selected external users try the software in normal conditions and report problems for the developers to fix.',
      '把参与者、使用环境、反馈和修复连成完整过程。'),
    point('21/S/23 Q8(c)(i)',
      'Use integration testing to check how modules work together.',
      '题干把已单独测试过的模块组合起来，重点是它们之间的交互。'),
    point('21/S/23 Q8(c)(ii)',
      'Replace the faulty module with a stub. Have it return a known value or log the call.',
      '说明替换哪个模块，以及替身要给出什么可预期的行为。'),
    point('23/S/23 Q5(a)',
      'For white-box testing, inspect the decisions in the code and choose inputs that exercise different paths.',
      '从源码找分支，设计能走不同路径的数据，并事先写下预期结果。')
  ],
  'S12.06': [
    point('23/W/25 Q6(a)',
      'Cover every possible check digit. Calculate the expected results independently and compare them with the program outputs.',
      '测试策略要说明覆盖范围和判断依据。先独立求出校验位，再与实际输出比较。'),
    point('21/S/25 Q6(a)',
      'For every test, match the data category to a concrete input and predict the exact result.',
      '逐行核对测试类别、可输入的数据和预期结果三者是否一致。')
  ],
  'S12.07': [
    point('21/S/25 Q6(a)',
      'Test the allowed endpoints and values just outside them. Predict acceptance or rejection for each input.',
      '先标出有效区间。端点和紧挨端点的无效值各自写出预期结果。'),
    point('22/W/23 Q4(b)',
      'Give each sequence a distinct purpose. Try all odd, all even and equal counts, then test the stopping condition.',
      '每组数据都要说明用途。把奇偶分布与终止条件分开检验。')
  ],
  'S12.08': [
    point('22/W/24 Q1(a)',
      'Fixing an existing fault is corrective maintenance.',
      '找到程序原本应满足却未满足的要求。'),
    point('23/W/23 Q1(d)',
      'A change to comply with a new law is adaptive maintenance because the external requirements have changed.',
      '指出外部要求怎样变化，再解释为什么程序要跟着改。'),
    point('23/S/23 Q5(b)',
      'Improving the speed or usability of a working system is perfective maintenance.',
      '指出已有功能的改进，例如运行更快或更易操作。')
  ],
  'S12.09': [
    point('21/S/25 Q7(b)(ii)',
      'Handle a missing or empty file by initialising the first record. Keep the existing allocation logic for a populated file.',
      '分别试不存在、空文件和已有数据三种情况。只在需要初始化时写入起始编号和零值。'),
    point('21/W/24 Q3(c)',
      'Skip the first n − 1 lines. Check EOF before each read and return success only after displaying all three required lines.',
      '从第 n 行开始输出。跳行和输出时都要检查文件尾，行数不足时返回失败。')
  ]
};

export const reviewNotes = [
  '样本为本地 2023–2025 年 5/6 月、10/11 月的 21、22、23 卷，共 18 套、384 小问、1350 分。逐卷比对原卷右栏分值与小问结束页的顺序，逐项核对评分方案页码、题号和分值，均与登记相符。',
  '246 小问带有多个考纲标签。按标签统计，内置和库函数涉及 69 小问，过程 52 问，文件处理 51 问，数组 48 问，函数 46 问。综合题可同时计入多项，次数不能相加推算分值或预测下一次考试。',
  '7 小问的首个标签来自第 5 或第 6 章，合计 13 分。其中 5 问也涉及第 11 章，另 2 问只登记了前八章标签。全部纳入卷面核验。',
  '37 项考纲要求中有 35 项可关联真题。本批登记未标注 S9.03 与 S10.08 的直接考题，这两项按考纲编写，仍需教学和检查。',
  '英文答题提示和中文讲评由教师归纳。关联题号用来定位原题，综合题的提示只针对本项能力。提示条数不等于分值，替代答案与给分限制应查该题评分方案。'
];
