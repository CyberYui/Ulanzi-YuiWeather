.PHONY: help build test install install-sim package clean

PLUGIN_ID := com.ulanzi.ulanzistudio.weather.ulanziPlugin

help:
	@echo "targets:"
	@echo "  make build       - bundle src/main.js -> dist/app.js"
	@echo "  make test        - smoke tests (no simulator needed)"
	@echo "  make install     - copy into Ulanzi Studio plugins folder"
	@echo "  make install-sim - copy into the bundled SDK simulator"
	@echo "  make package     - build dist/$(PLUGIN_ID).zip"
	@echo "  make clean       - remove dist/"

build:
	node $(PLUGIN_ID)/build.mjs

test:
	node $(PLUGIN_ID)/gen-backgrounds.mjs
	node $(PLUGIN_ID)/test/smoke.mjs

install:
	node $(PLUGIN_ID)/install.mjs

install-sim:
	node $(PLUGIN_ID)/install.mjs --sim

package:
	node scripts/package.mjs

clean:
	rm -rf dist