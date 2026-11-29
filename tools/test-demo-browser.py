"""Run against the final HTML through a loopback server. Requires Python Playwright and Chromium."""
import argparse
import functools
import http.server
import json
from pathlib import Path
import threading

from playwright.sync_api import sync_playwright, expect

STATE_KEY = "warning-shots.qihe.v1"
BOOKS = ["楼梯间的留言簿", "末班播音室"]
SOURCES = [
    ("When Is It Worth Personally Preparing for AI Disasters?", "BDN · Future Sonder · 2026-07-25", "https://futuresonder.substack.com/p/when-is-it-worth-personally-preparing"),
    ("Personal Effort to Reduce Biorisk", "jefftk · LessWrong · 2026-09-03", "https://www.lesswrong.com/posts/ksdewBFC5vtCDM4tx/personal-effort-to-reduce-biorisk"),
]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def button(scope, name):
    return scope.get_by_role("button", name=name, exact=True)


def phase(page, name):
    page.wait_for_function("(name) => JSON.parse(localStorage.getItem('warning-shots.qihe.v1'))?.phase === name", arg=name)


def snapshot(page):
    return (page.evaluate("(key) => localStorage.getItem(key)", STATE_KEY),
            page.locator("main").inner_text(), page.evaluate("window.scrollY"))


def on_screen(locator):
    return locator.evaluate("""el => { const r=el.getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1; }""")


def touch_scroll(session, area):
    bounds = area.bounding_box()
    x = bounds["x"] + bounds["width"] / 2
    y = bounds["y"] + bounds["height"] * 0.80
    distance = min(bounds["height"] * 0.55, 260)
    session.send("Input.dispatchTouchEvent", {"type":"touchStart", "touchPoints":[{"x":x,"y":y}]})
    for step in range(1, 11):
        session.send("Input.dispatchTouchEvent", {"type":"touchMove", "touchPoints":[{"x":x,"y":y-distance*step/10}]})
    session.send("Input.dispatchTouchEvent", {"type":"touchEnd", "touchPoints":[]})


def check_sources(page, mobile):
    opener = button(page.locator("header.mast"), "参考资料")
    opener.tap() if mobile else opener.click()
    dialog = page.get_by_role("dialog", name="参考资料")
    opinion = dialog.locator("section").filter(has=page.get_by_role("heading", name="作者观点", exact=True))
    for title, byline, href in SOURCES:
        article = opinion.locator("article").filter(has=page.get_by_role("heading", name=title, exact=True))
        expect(article).to_contain_text(byline)
        expect(article.get_by_role("link")).to_have_attribute("href", href)
    expect(dialog.get_by_role("heading", name="官方应急资料")).to_be_visible()
    expect(dialog.get_by_role("heading", name="游戏虚构设定")).to_be_visible()
    button(dialog, "返回游戏").click()
    expect(dialog).to_have_count(0)


def check_reading(page, context, mobile):
    opener = button(page.locator(".site-foot"), "书架")
    opener.scroll_into_view_if_needed()
    baseline = snapshot(page)
    if mobile:
        assert baseline[2] > 0, "phone test must preserve a meaningful scroll position"
    session = context.new_cdp_session(page) if mobile and context.browser.browser_type.name == "chromium" else None
    for title in BOOKS:
        opener.tap() if mobile else opener.click()
        shelf = page.get_by_role("dialog", name="书架", exact=True)
        book = button(shelf, "打开《" + title + "》")
        book.tap() if mobile else book.click()
        reader = page.get_by_role("dialog", name=title, exact=True)
        area = reader.locator(".dialog-scroll")
        expect(reader.locator(".reading-text section")).to_have_count(4)
        assert area.evaluate("e => e.scrollHeight > e.clientHeight")
        if session:
            touch_scroll(session, area)
        elif mobile:
            area.focus()
            page.keyboard.press("PageDown")
        else:
            area.hover()
            page.mouse.wheel(0, 470)
        expect(area).not_to_have_js_property("scrollTop", 0)
        if mobile:
            close = button(reader, "返回游戏")
            assert on_screen(close), "player must see the close button while reading"
            close.tap()
        else:
            page.keyboard.press("Escape")
            expect(reader).to_have_count(0)
            expect(book).to_be_focused()
            page.keyboard.press("Escape")
        expect(page.get_by_role("dialog")).to_have_count(0)
        expect(opener).to_be_focused()
        after = snapshot(page)
        assert after[:2] == baseline[:2], "the saved game and game screen must be unchanged"
        assert abs(after[2]-baseline[2]) <= 1, (after[2],baseline[2])
    if session:
        session.detach()
    print(("phone" if mobile else "desktop"), "both readers scrolled, closed, and restored state/focus; scrollY =", baseline[2])


def run_game(browser, url, mobile=False):
    context = browser.new_context(viewport={"width":390 if mobile else 1280,"height":844 if mobile else 820},
        is_mobile=mobile,has_touch=mobile,device_scale_factor=2 if mobile else 1,locale="zh-CN",reduced_motion="reduce")
    page = context.new_page()
    errors, resources = [], []
    page.on("pageerror",lambda err: errors.append(str(err)))
    page.on("request",lambda req: resources.append(req.url))
    page.goto(url)
    expect(page.get_by_role("heading",name="灯灭之后",exact=True)).to_be_visible()
    context.set_offline(True)
    check_sources(page,mobile)
    page.get_by_role("button",name="开始规划").click()
    page.get_by_role("button",name="进入物资规划").click()
    phase(page,"plan")
    expect(button(page,"增加折叠光伏板")).to_be_disabled()
    page.get_by_role("button",name="选好物资，查看情景").click()
    page.get_by_role("button",name="开始逐日推演").click()
    phase(page,"play")
    page.get_by_role("button",name="查看下一天").click()
    expect(page.get_by_role("heading",name="消息从楼下传来")).to_be_visible()
    check_sources(page,mobile)
    check_reading(page,context,mobile)
    page.get_by_role("button",name="查看下一天").click()
    page.get_by_role("button",name="查看本局复盘").click()
    expect(page.get_by_role("heading",name="需要外部帮助")).to_be_visible()
    expect(page.locator("main .section-top")).to_contain_text("第 3 天")
    expect(page.locator("main .section-top")).to_contain_text("食物")
    page.get_by_role("button",name="调整物资，再跑同一局").click()
    for _ in range(2):
        button(page,"增加两日份即食餐").click()
    page.get_by_role("button",name="选好物资，查看情景").click()
    page.get_by_role("button",name="开始逐日推演").click()
    page.get_by_role("button",name="直达复盘").click()
    expect(page.get_by_role("heading",name="紧张度过")).to_be_visible()
    expect(page.locator(".compare")).to_contain_text("自给多 1 天")
    page.locator(".model-details summary").click()
    expect(page.locator(".model-details")).to_contain_text("连续两天")
    page.locator(".shopping summary").click()
    expect(page.locator(".shopping")).to_contain_text("两日份即食餐 × 3")
    page.get_by_role("button",name="更换情景").click()
    page.get_by_role("radio",name="街角只收现款",exact=False).check()
    page.get_by_role("button",name="开始逐日推演").click()
    expect(page.get_by_role("heading",name="柜台摆出了零钱盘")).to_be_visible()
    page.get_by_role("button",name="直达复盘").click()
    phase(page,"report")
    assert not page.locator(".compare").count(), "different scenarios must not compare as the same run"
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert resources == [url], resources
    assert not errors,errors
    before=snapshot(page)[0]
    context.set_offline(False)
    page.reload()
    phase(page,"report")
    assert snapshot(page)[0] == before, "save/restore changed the run"
    print(("phone 390x844 touch" if mobile else "desktop 1280x820"),"both scenarios and same-seed retry passed with networking disabled")
    context.close()


def check_bounds(browser,url):
    context=browser.new_context(viewport={"width":320,"height":640},is_mobile=True,has_touch=True)
    p=context.new_page();p.goto(url)
    p.get_by_role("button",name="开始规划").click()
    p.get_by_label("同住成人").fill("1");p.get_by_label("居住楼层").fill("2")
    p.get_by_label("可用预算").fill("16");p.get_by_label("储物空间").fill("2")
    p.get_by_role("button",name="进入物资规划").click()
    expect(p.get_by_role("button",name="选好物资，查看情景")).to_be_disabled()
    for label in ["移出整箱饮用水","移出两日份即食餐","移出便携电源"]:
        button(p,label).click()
    button(p,"增加手摇收音机").click()
    expect(button(p,"增加便携电源")).to_be_disabled()
    p.get_by_role("button",name="选好物资，查看情景").click()
    p.get_by_role("radio",name="按种子抽取情景",exact=False).check()
    p.get_by_label("情景种子").fill("TEST-320")
    p.get_by_role("button",name="开始逐日推演").click()
    phase(p,"play")
    assert json.loads(snapshot(p)[0])["seed"]=="TEST-320"
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
    print("320px custom household, hard limits and seeded random launch passed")
    context.close()


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--chromium",help="Path to an existing Chromium binary")
    parser.add_argument("--directory",type=Path,default=Path(__file__).resolve().parents[1]/"dist")
    args=parser.parse_args()
    assert (args.directory/"index.html").is_file(),"Run npm run build first"
    with http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(QuietHandler,directory=str(args.directory))) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url="http://127.0.0.1:"+str(server.server_port)+"/"
        try:
            with sync_playwright() as pw:
                browser=pw.chromium.launch(executable_path=args.chromium, args=["--disable-dev-shm-usage"])
                try:
                    run_game(browser,url)
                    run_game(browser,url,True)
                    check_bounds(browser,url)
                finally:
                    browser.close()
        finally:
            server.shutdown()
