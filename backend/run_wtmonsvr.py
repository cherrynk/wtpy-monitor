#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
WtMonSvr 监控服务启动脚本

作为控制台后端，提供 HTTP 接口和 WebSocket 推送，整合数据管理、任务调度、事件转发等。
官方文档: https://wtdocs.readthedocs.io/zh/latest/docs/console/wtmonsvr.html
"""

import os
import sys

# 可选：配置在线回测时需启用 WtDtServo
# from wtpy import WtDtServo
# dtServo = WtDtServo()
# dtServo.setBasefiles(
#     commfile="../common/commodities.json",
#     contractfile="../common/contracts.json",
#     holidayfile="../common/holidays.json",
#     sessionfile="../common/sessions.json",
#     hotfile="../common/hots.json",
# )
# dtServo.setStorage("../storage/")
# dtServo.commitConfig()

def main():
    try:
        from wtpy.monitor import WtMonSvr
    except ImportError:
        print("未安装 wtpy，请先执行: pip install -r requirements.txt")
        sys.exit(1)

    # 策略组合部署根目录；不传则使用 wtpy 内置的 html 资源目录
    deploy_dir = os.environ.get("WTMONSVR_DEPLOY_DIR", "./deploy")
    if not os.path.isdir(deploy_dir):
        os.makedirs(deploy_dir, exist_ok=True)
        print(f"已创建部署目录: {os.path.abspath(deploy_dir)}")

    port = int(os.environ.get("WTMONSVR_PORT", "8099"))

    svr = WtMonSvr(deploy_dir=deploy_dir)

    # 可选：挂载回测管理模块
    # from wtpy.monitor import WtBtMon
    # btMon = WtBtMon(deploy_folder="./bt_deploy", logger=svr.logger)
    # svr.set_bt_mon(btMon)
    # svr.set_dt_servo(dtServo)

    print(f"WtMonSvr 启动中: http://127.0.0.1:{port}")
    print(f"  - PC 控制台: http://127.0.0.1:{port}/console")
    print(f"  - 移动控制台: http://127.0.0.1:{port}/mobile")
    print("按 Enter 退出...")

    svr.run(port=port, bSync=False)
    input("press enter key to exit\n")


if __name__ == "__main__":
    main()
