NAME=popos-corner-window
UUID=popos-corner-window@jules.extension

.PHONY: all clean install package

all: schemas

schemas: extension/schemas/gschemas.compiled

extension/schemas/gschemas.compiled: extension/schemas/org.gnome.shell.extensions.popos-corner-window.gschema.xml
	glib-compile-schemas extension/schemas/

install: all
	mkdir -p ~/.local/share/gnome-shell/extensions/$(UUID)
	cp -r extension/* ~/.local/share/gnome-shell/extensions/$(UUID)/

package: all
	cd extension && zip -r ../$(NAME).shell-extension.zip *

clean:
	rm -f extension/schemas/gschemas.compiled
	rm -f $(NAME).shell-extension.zip
