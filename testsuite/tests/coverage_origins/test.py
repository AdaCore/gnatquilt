"""
Coverage origins: check that the report contains an expandable section for
coverage origins on SCOs that are at least partially covered.
"""

import os

from e3.fs import mv

from coverage import src_instr_and_build, src_run, coverage
from webdriver import FirefoxDriver

from selenium.webdriver.common.by import By

with FirefoxDriver() as driver:
   # build_run_and_coverage("src-traces", "p.gpr", "stmt+mcdc", ["obj/main"], extra_coverage_args=["--origins"])
    traces_dir = "traces"
    project = "p.gpr"
    level = "stmt+mcdc"
    mains = ["obj/main"]
    extra_instr_args = ["--dump-filename-simple"]
    extra_coverage_args= ["--origins"]

    # Clean the traces directory
    if os.path.isdir(traces_dir):
        for file in os.listdir(traces_dir):
            os.rm(os.path.join(traces_dir,file), recursive=True, glob=False)
    else:
        os.mkdir(traces_dir)

    # Instrument the project under test
    src_instr_and_build(project, level, mains, extra_instr_args)

    # Run the executable in several ways to get different origins for covered
    # SCOs
    src_run(mains, ["0"])
    mv("main.srctrace", "traces/zero.srctrace")
    src_run(mains, ["1"])
    mv("main.srctrace", "traces/one.srctrace")
    src_run(mains, ["2"])
    mv("main.srctrace", "traces/two.srctrace")

    # Run the coverage analysis with origins
    coverage(project, level, extra_coverage_args, "traces")

    # Check the report:
    driver.get("file://" + os.getcwd() + "/obj/index.html")

    # Navigate to a source file
    driver.find_element(By.LINK_TEXT, "main.adb").click()

    def find_elt (text):
        driver.find_element(By.XPATH, text)

    # Click on an expandable message
    driver.find_element(
        By.XPATH,
        ".//td[contains(@class,'xcov-source-row-line-no')]/div/mat-icon",
    ).click()

    # Check that the coverage origins on the covered decision is not missing
    # from the report.
    find_elt (""".//span[contains(., 'statement')]""")
    # Note: find_element seems to be unable to find string that containt "."
    # so the text to look for is adapted in consequence.
    find_elt (""".//td[contains(string(), 'coverage from')]""")
    find_elt (""".//td[contains(string(), 'zero')]""")
    find_elt (""".//td[contains(string(), 'one')]""")
    find_elt (""".//td[contains(string(), 'two')]""")
