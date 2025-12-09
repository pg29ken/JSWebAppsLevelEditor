$(function() {
	let blockCounter = 0;

	const $editor = $('#editor');
	const $levelId = $('#level-id');
	
	function createBlock(blockData, className) {
		const id = blockData.id

		const block = $('<div></div>')
			.addClass(className)
			.attr('id',id)
			.css({
				top: blockData.y,
				left: blockData.x,
				width: blockData.width,
				height: blockData.height,
			})
			.appendTo($editor)
		
		block.draggable({
			containment: "#editor"
		});

		block.on("contextmenu", function (e) {
			e.preventDefault();
			if (confirm("Delete this block")) {
				$(this).remove();
			}
		});

		return block;
	}

	function collectBlocks() {
		const blocks = [];
		$(".block").each(function () {
			const b = $(this);
			const pos = b.position();
			blocks.push({
				id: b.attr('id'),
				x: pos.left,
				y: pos.top,
				width: b.width(),
				height: b.height(),
				type: "block",
                className: b.attr('class')
			});
		});

		return blocks;
	};

	function renderLevel(blocks) {
		$editor.empty();
		blockCounter = 0;
		blocks.forEach(b => {
			createBlock(b, b.className || 'block');
		})
	}

	$('#add-block').click(function () {
        createBlock({}, 'block');
    });

    $('#add-slim-block').click(function () {
        createBlock({},'block slim');
    });

    $('#add-short-block').click(function () {
        createBlock({},'block short');
    });

    $('#add-pig').click(function () {
        createBlock({},'block pig');
    });

    $('#add-catapult').click(function () {
        createBlock({},'block catapult');
    });
    $('#clear-editor').click(function () {
        if (confirm("Clear Scene?")) {
				$editor.empty();
			}
        
    });

    $('#save-level').click(function () {
        const blocks = collectBlocks();

        if (blocks.length === 0) {
            alert('The level is empty. Add some blocks before saving.');
            return;
        }

        const id = $levelId.val().trim();
        const payload = { blocks };

        let method, url;
        if (id) {
            
            method = 'PUT';
            url = '/api/v1/levels/' + encodeURIComponent(id);
        } else {
            method = 'POST';
            url = '/api/v1/levels';
        }

        $.ajax({
            url,
            method,
            contentType: 'application/json',
            data: JSON.stringify(payload),
            success: function (response) {
         
                alert(response.message + ' (ID = ' + response.id + ')');

                if (!id) {
              
                    $levelId.val(response.id);
                }

            },
            error: function (xhr) {
                const msg = xhr.responseJSON?.error || xhr.responseText || 'Unknown error';
                alert('Error saving level: ' + msg);
            }
        });
    });

    $('#load-level').click(function () {
        const id = $levelId.val().trim();

        if (!id) {
            alert('Please enter a Level ID to load.');
            return;
        }

        const url = '/api/v1/levels/' + encodeURIComponent(id);

        $.ajax({
            url,
            method: 'GET',
            contentType: 'application/json',
            success: function (response) {
                renderLevel(response.blocks || []);
                alert('Level loaded successfully.');
            },
            error: function (xhr) {
                const msg = xhr.responseJSON?.error || xhr.responseText || 'Unknown error';
                alert('Error loading level: ' + msg);
            }
        });
    });

    $('#delete-level').click(function () {
        const id = $levelId.val().trim();

        if (!id) {
            alert('Please enter a Level ID to delete.');
            return;
        }

        if (!confirm(`Are you sure you want to delete level "${id}"?`)) {
            return;
        }

        const url = '/api/v1/levels/' + encodeURIComponent(id);

        $.ajax({
            url,
            method: 'DELETE',
            success: function () {
                alert('Level deleted.');

                $levelId.val('');
                $editor.empty();
            },
            error: function (xhr) {
                const msg = xhr.responseJSON?.error || xhr.responseText || 'Unknown error';
                alert('Error deleting level: ' + msg);
            }
        });
    });

});