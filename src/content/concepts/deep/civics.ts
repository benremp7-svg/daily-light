import type { Deep } from '../types';

// Strictly neutral and factual: how things work, no political opinions or party framing.
const d = (explain: string, mistake: string, practice: [string, string], connects: [string, string], wiki: string[], book: string, video?: string): Deep =>
  ({ explain, mistake, practice: { q: practice[0], a: practice[1] }, connects: { id: connects[0], why: connects[1] }, wiki, book, video });

export const CIVICS_DEEP: Record<string, Deep> = {
  'civ-branches': d(
    'The U.S. Constitution splits federal power into three branches. The legislative branch (Congress: the House and the Senate) writes laws and controls spending. The executive branch (the President, Vice President and federal agencies) carries out laws. The judicial branch (the Supreme Court and lower federal courts) interprets laws and settles disputes about them. The framers split power so no single group could hold all of it.',
    'Thinking the President makes laws. The President can propose and sign or veto them, but Congress writes and passes them.',
    ['Which branch would decide whether a law fits the Constitution?', 'The judicial branch, through the courts.'],
    ['civ-checks', 'Checks and balances explain how the branches limit each other.'],
    ['Separation of powers', 'Federal government of the United States'], 'federalist', 'government:2'),
  'civ-checks': d(
    'Checks and balances give each branch ways to limit the others. Congress can pass laws, but the President can veto them, and Congress can override a veto with a two-thirds vote in both chambers. The President appoints judges, but the Senate must confirm them. Courts can strike down laws and actions that conflict with the Constitution. James Madison explained the reasoning in Federalist No. 51.',
    'Thinking one branch is "in charge" of the others. Each has its own powers and its own limits.',
    ['Name one check the Senate has on the President.', 'For example: confirming or rejecting appointments like judges and cabinet members, or approving treaties (two-thirds vote).'],
    ['civ-veto', 'The veto and the override are one of the clearest checks.'],
    ['Separation of powers', 'Federalist No. 51'], 'federalist', 'government:2'),
  'civ-billlaw': d(
    'A bill can start in either chamber of Congress (bills that raise revenue must start in the House). It goes to a committee, which can hold hearings, change it or let it die. If it passes the full chamber, the other chamber does the same. Both chambers must pass identical text, sometimes worked out in a conference committee. Then the President signs it into law or vetoes it.',
    'Thinking most bills become law. The large majority never make it out of committee.',
    ['Where do most bills stop?', 'In committee. Most are never voted on by the full chamber.'],
    ['civ-veto', 'The President\'s signature or veto is the final step.'],
    ['Act of Congress', 'United States congressional committee'], 'federalist', 'government:8'),
  'civ-veto': d(
    'When Congress passes a bill, the President has 10 days (not counting Sundays) to sign or veto it. A veto sends it back to Congress, which can override it with a two-thirds vote in both the House and the Senate. If the President does nothing while Congress is in session, the bill becomes law without a signature. If Congress adjourns during those 10 days, an unsigned bill dies, which is called a pocket veto.',
    'Thinking a veto is final. Congress can override it, though that requires broad agreement.',
    ['The House has 435 members. How many votes are needed to override a veto if all are present?', '290, which is two-thirds of 435 (rounded up).'],
    ['civ-checks', 'The veto and the override are a check in both directions.'],
    ['Veto', 'Pocket veto'], 'federalist', 'government:10'),
  'civ-billofrights': d(
    'The Bill of Rights is the first ten amendments to the Constitution, ratified in 1791. They protect freedoms like speech, religion, press, assembly and petition (First Amendment), and rights for people accused of crimes, such as protection against unreasonable searches and the right to a jury trial. Originally they limited only the federal government. After the 14th Amendment, courts applied most of them to the states too.',
    'Thinking free speech means no consequences from anyone. The First Amendment limits the government, not private companies or people.',
    ['A private company deletes a post on its app. Does that violate the First Amendment?', 'Generally no. The First Amendment restricts government action, not private companies.'],
    ['civ-amend', 'The Bill of Rights was added through the amendment process.'],
    ['United States Bill of Rights', 'Fourteenth Amendment to the United States Constitution'], 'federalist', 'government:22'),
  'civ-amend': d(
    'Article V lays out how to amend the Constitution. The common route: two-thirds of both the House and the Senate propose an amendment, then three-quarters of the states (38 of 50) ratify it. The process was made difficult on purpose so the Constitution would change only with broad agreement. There have been 27 amendments since 1789.',
    'Thinking Congress alone can change the Constitution. The states must ratify.',
    ['How many states must ratify an amendment?', '38, which is three-quarters of 50.'],
    ['civ-billofrights', 'The first ten amendments are the Bill of Rights.'],
    ['Article Five of the United States Constitution', 'List of amendments to the United States Constitution'], 'federalist'),
  'civ-federalism': d(
    'Federalism means power is shared between the national government and the states. The federal government handles things like national defense, currency and foreign relations. States handle many everyday areas like most criminal law, driver\'s licenses and schools. The 10th Amendment says powers not given to the federal government are reserved to the states or the people. Where the line sits is often debated.',
    'Thinking the federal government runs everything. Most laws you deal with day to day come from your state and town.',
    ['Who sets the minimum age for a driver\'s license, the federal government or your state?', 'Your state.'],
    ['civ-local', 'State and local governments are the other half of federalism.'],
    ['Federalism in the United States', 'Tenth Amendment to the United States Constitution'], 'federalist', 'government:3'),
  'civ-electoral': d(
    'Americans vote for President by state. Each state gets electors equal to its number of Representatives plus its two Senators, and D.C. gets 3, for 538 total. In 48 states the candidate who wins the most votes in the state wins all its electors; Maine and Nebraska split theirs by district. A candidate needs 270 electoral votes to win. If no one reaches 270, the House chooses.',
    'Thinking the national popular vote decides the presidency. It is decided by electoral votes, state by state.',
    ['Why does a candidate need 270?', 'There are 538 electoral votes, and 270 is the smallest number that is more than half.'],
    ['civ-census', 'The census decides how many Representatives, and so electors, each state gets.'],
    ['United States Electoral College', 'Twelfth Amendment to the United States Constitution'], 'federalist', 'government:35'),
  'civ-primaries': d(
    'Most elections happen in two rounds. In primaries (or caucuses), each party chooses its candidate. In the general election, the parties\' candidates face each other and all eligible voters can vote. States set their own primary rules: in a closed primary, only registered party members can vote in that party\'s primary; in an open primary, any registered voter can choose which one to vote in.',
    'Skipping primaries because they seem less important. They narrow the choices voters see in November.',
    ['In a closed primary, who can vote in a party\'s primary?', 'Only voters registered with that party.'],
    ['civ-electoral', 'Primaries pick the candidates who then compete for electoral votes.'],
    ['Primary elections in the United States', 'General election'], 'naked-economics', 'government:38'),
  'civ-judicialreview': d(
    'Judicial review is the power of courts to strike down laws or government actions that conflict with the Constitution. It is not spelled out in the Constitution\'s text. The Supreme Court established it in Marbury v. Madison (1803), in an opinion by Chief Justice John Marshall. It makes the courts a major check on the other two branches.',
    'Thinking courts can review any law whenever they want. They generally rule only on real cases brought before them.',
    ['Which 1803 case established judicial review?', 'Marbury v. Madison.'],
    ['civ-checks', 'Judicial review is the courts\' main check on Congress and the President.'],
    ['Judicial review in the United States', 'Marbury v. Madison'], 'federalist', 'government:20'),
  'civ-jury': d(
    'The Constitution guarantees the right to a jury trial in criminal cases (Sixth Amendment) and in many federal civil cases (Seventh Amendment). In a criminal trial, the prosecution must prove guilt "beyond a reasonable doubt," the highest standard of proof. Jurors are ordinary citizens chosen from the community, which keeps the people involved in justice.',
    'Thinking "not guilty" means "proven innocent." It means the prosecution did not prove guilt beyond a reasonable doubt.',
    ['What is the standard of proof in a criminal trial?', 'Beyond a reasonable doubt.'],
    ['logic-burden', 'The burden of proof in court is the legal version of the logic idea.'],
    ['Jury trial', 'Burden of proof (law)'], 'federalist', 'government:17'),
  'civ-local': d(
    'State and local governments handle much of daily life: schools, police and fire departments, roads, parks, water, zoning and local taxes. Local leaders include mayors, city councils, county officials and school boards. These meetings are usually open to the public, and many allow public comment, which makes local government the easiest level to take part in.',
    'Paying attention only to national news. Local decisions often affect your daily life more directly.',
    ['Name two things your town or county government likely decides.', 'For example: road repairs, park hours, school budgets, local taxes, zoning or trash pickup.'],
    ['civ-federalism', 'Federalism is why so many decisions are made locally.'],
    ['Local government in the United States', 'State governments of the United States'], 'naked-economics', 'government:3'),
  'civ-census': d(
    'The Constitution requires a count of everyone living in the U.S. every 10 years. The census decides how the 435 House seats are divided among states (apportionment), which also changes each state\'s electoral votes. It also guides how a lot of federal funding is distributed and helps businesses and planners understand communities.',
    'Thinking the census only counts citizens. It aims to count every resident.',
    ['How often is the census taken?', 'Every 10 years, in years ending in 0.'],
    ['civ-electoral', 'Census results set each state\'s number of electors.'],
    ['United States census', 'United States congressional apportionment'], 'naked-economics', 'government:5'),
  'civ-supplydemand': d(
    'Supply is how much of something sellers offer; demand is how much buyers want. When demand rises and supply stays the same, prices tend to rise. When supply rises and demand stays the same, prices tend to fall. The price where the amount offered meets the amount wanted is called the equilibrium. This simple model explains a lot, from concert tickets to gas prices.',
    'Thinking price is set by what something "should" cost. In most markets, it moves with supply and demand.',
    ['A popular new sneaker has a limited release. What usually happens to resale prices, and why?', 'They rise, because demand is high and supply is small.'],
    ['civ-inflation', 'When too much money chases too few goods, prices rise across the board.'],
    ['Supply and demand', 'Economic equilibrium'], 'naked-economics', 'economics:4'),
  'civ-inflation': d(
    'Inflation is a general rise in prices over time, which means each dollar buys a little less. It is often measured with the Consumer Price Index (CPI), which tracks the cost of a typical basket of goods and services. Economists point to several causes, including strong demand, rising costs and growth in the money supply. Central banks often aim for low, steady inflation, around 2% a year in the U.S.',
    'Thinking any price increase is inflation. Inflation is prices rising broadly, not one item getting pricier.',
    ['If inflation is 3% a year, about how much would a $10 item cost next year?', 'About $10.30.'],
    ['civ-fed', 'The Federal Reserve adjusts interest rates partly to manage inflation.'],
    ['Inflation', 'Consumer price index'], 'naked-economics', 'economics:7'),
  'civ-interest': d(
    'Interest is the price of using someone else\'s money. When you borrow, you pay interest; when you save, the bank pays you. Interest is shown as a yearly percentage. For loans and credit cards, look at the APR (annual percentage rate); for savings, look at the APY (annual percentage yield), which includes compounding. Small differences in rates add up over years.',
    'Ignoring the interest rate and looking only at the monthly payment.',
    ['You borrow $1,000 at 10% simple interest for one year. How much do you pay back?', '$1,100: the $1,000 plus $100 in interest.'],
    ['tech-compound', 'Compound interest is how interest grows on top of interest.'],
    ['Interest rate', 'Annual percentage rate'], 'psychology-money', 'economics:10'),
  'civ-fed': d(
    'The Federal Reserve ("the Fed") is the central bank of the United States. Its main jobs include keeping prices stable, supporting maximum employment, and keeping the banking system safe. Its main tool is setting a target for short-term interest rates. Raising rates tends to slow borrowing and spending; lowering them tends to encourage it. The Fed is designed to be independent from day-to-day politics.',
    'Thinking the Fed prints all the cash or sets every interest rate directly. It influences rates; banks set the ones you see.',
    ['If the Fed raises interest rates, what tends to happen to borrowing?', 'It tends to slow down, because loans cost more.'],
    ['civ-inflation', 'Managing inflation is one of the Fed\'s main goals.'],
    ['Federal Reserve', 'Monetary policy'], 'naked-economics', 'economics:10'),
  'civ-taxes': d(
    'Governments collect taxes to pay for shared services. Federal taxes fund things like Social Security, Medicare, defense and interest on the debt. State and local taxes fund many schools, roads, police and parks. Common types include income taxes, payroll taxes, sales taxes and property taxes. How much to tax and spend, and on what, are central questions people disagree about.',
    'Thinking all your taxes go to one place. Different taxes go to different levels of government.',
    ['Which tax most often helps pay for local public schools?', 'Property taxes, in many places.'],
    ['civ-deficit', 'When spending is higher than tax revenue, the government runs a deficit.'],
    ['Taxation in the United States', 'United States federal budget'], 'naked-economics', 'economics:31'),
  'civ-brackets': d(
    'The U.S. federal income tax is progressive: higher slices of income are taxed at higher rates. Only the income inside each bracket is taxed at that bracket\'s rate. So moving into a higher bracket never lowers your take-home pay; only the extra dollars pay the higher rate. Your effective rate (total tax ÷ total income) is always lower than your top bracket.',
    'Believing a raise can push you into a bracket that makes you take home less. Only the new dollars are taxed at the higher rate.',
    ['Imagine a simple system: 10% on the first $10,000 and 20% on anything above. How much tax is owed on $15,000?', '$2,000: $1,000 on the first $10,000 plus $1,000 (20% of $5,000).'],
    ['civ-paycheck', 'Tax withholding on your paycheck is based on these brackets.'],
    ['Progressive tax', 'Tax rate'], 'naked-economics', 'economics:31'),
  'civ-deficit': d(
    'A deficit is when the government spends more than it takes in during one year. The debt is the total amount owed, built up from past deficits (minus surpluses). The government borrows by selling Treasury bonds to investors, other countries and the Fed. Economists debate how much debt is too much and what the right balance is.',
    'Mixing up deficit and debt. The deficit is one year\'s shortfall; the debt is the running total.',
    ['A government spends $5 trillion and collects $4 trillion this year. What is the deficit?', '$1 trillion, which adds to the total debt.'],
    ['civ-taxes', 'Taxes and spending together decide whether there is a deficit.'],
    ['Government budget balance', 'National debt of the United States'], 'naked-economics', 'economics:9'),
  'civ-gdp': d(
    'Gross domestic product (GDP) is the total value of all final goods and services produced in a country in a year. It is the most common measure of an economy\'s size, and its growth rate shows whether the economy is expanding or shrinking. GDP per capita divides by population to compare countries. GDP does not measure everything, like unpaid work, inequality or well-being.',
    'Treating GDP as a measure of how happy or well-off people are. It measures production.',
    ['Country A has a bigger GDP than Country B but also five times the population. Which comparison tells you more about the average person?', 'GDP per capita, because it adjusts for population.'],
    ['civ-unemployment', 'GDP and unemployment are two of the main signals of how an economy is doing.'],
    ['Gross domestic product', 'GDP per capita'], 'naked-economics', 'economics:5'),
  'civ-opportunity': d(
    'Opportunity cost is the value of the next-best thing you give up when you choose something. Spending Saturday at a tournament means giving up whatever else you would have done. Every choice of time or money has one, even when no money changes hands. Thinking in opportunity costs helps you compare real options instead of judging one choice alone.',
    'Thinking something is "free" because it costs no money. Time and attention have opportunity costs too.',
    ['You can work 4 hours for $60 or go to a friend\'s game. What is the opportunity cost of going to the game?', 'The $60 you would have earned (and anything else you\'d have done with those 4 hours).'],
    ['logic-sunkcost', 'Sunk costs are in the past; opportunity costs are about the choice in front of you.'],
    ['Opportunity cost', 'Trade-off'], 'naked-economics', 'economics:1'),
  'civ-unemployment': d(
    'The unemployment rate is the percentage of people in the labor force who do not have a job and are actively looking for one. People not looking for work, such as most students and retirees, are not in the labor force and are not counted. That is why the rate can drop even when people stop searching. Economists also watch the labor force participation rate.',
    'Thinking everyone without a job counts as unemployed. Only people actively looking count.',
    ['A town has 1,000 people in the labor force and 50 are looking for work. What is the unemployment rate?', '5%: 50 ÷ 1,000.'],
    ['civ-gdp', 'Unemployment usually rises when GDP shrinks.'],
    ['Unemployment', 'Labor force in the United States'], 'naked-economics', 'economics:5'),
  'civ-tariffs': d(
    'A tariff is a tax on imported goods, paid when the goods come into the country, usually by the importing business. Tariffs raise the price of imports, which can help domestic producers compete and raise government revenue. They can also raise prices for buyers and lead other countries to respond with tariffs of their own. Economists and politicians weigh these effects differently.',
    'Thinking the exporting country pays the tariff directly. It is collected from the importer, and costs can be passed on to buyers.',
    ['A $100 imported bike gets a 10% tariff. If the importer passes the whole cost on, what does the buyer pay?', '$110.'],
    ['civ-supplydemand', 'A tariff raises costs, which shifts supply and prices.'],
    ['Tariff', 'International trade'], 'naked-economics', 'economics:15'),
  'civ-credit': d(
    'A credit score is a number, usually from 300 to 850, that estimates how likely you are to repay borrowed money. The biggest factors in common scoring models are paying bills on time and how much of your available credit you use. The length of your credit history, new applications and the mix of accounts also matter. Higher scores usually mean lower interest rates.',
    'Thinking you need to carry a credit card balance to build credit. Paying in full every month builds it without interest.',
    ['What is the single biggest factor in most credit scores?', 'Payment history: paying bills on time.'],
    ['civ-interest', 'Your credit score affects the interest rate you\'re offered.'],
    ['Credit score in the United States', 'Credit history'], 'psychology-money', 'economics:11'),
  'civ-paycheck': d(
    'Your gross pay is what you earn before anything comes out. Your net pay (take-home pay) is what lands in your account. The difference is deductions: federal income tax withholding, Social Security and Medicare (together called FICA), often state income tax, and sometimes benefits like retirement savings. The W-4 form you fill out tells your employer how much income tax to withhold.',
    'Planning a budget around gross pay. Plan around net pay.',
    ['You earn $15 an hour and work 20 hours. Your gross pay is $300. If $45 is withheld, what is your net pay?', '$255.'],
    ['civ-brackets', 'Income tax withholding is based on the tax brackets.'],
    ['Paycheck', 'Federal Insurance Contributions Act'], 'psychology-money', 'economics:31'),
  'civ-stocksbonds': d(
    'A stock is a small piece of ownership in a company. If the company grows, the stock can rise in value, and some pay part of their profits as dividends. A bond is a loan to a company or government, which pays interest and returns the money at the end. Stocks have historically grown more over long periods but swing more; bonds tend to be steadier with lower returns. Spreading money across many investments is called diversification.',
    'Thinking stocks only go up. Their value can fall, sometimes a lot, especially in the short term.',
    ['You buy a bond. Are you an owner or a lender?', 'A lender. You\'re loaning money in exchange for interest.'],
    ['tech-compound', 'Long-term investing relies on growth compounding over time.'],
    ['Stock', 'Bond (finance)'], 'psychology-money', 'economics:11'),
};
