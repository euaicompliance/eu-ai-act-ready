/**
 * EU AI Act Ready Admin JavaScript
 *
 * @package
 */

// Import DataTables.
import 'datatables.net';
import 'datatables.net-dt/css/dataTables.dataTables.css';

( function ( $ ) {
	'use strict';

	const i18n =
		( typeof euaiactreadyAjax !== 'undefined' && euaiactreadyAjax.i18n ) ||
		{};

	// ========================================
	// 1. STATE VARIABLES
	// ========================================
	let currentProgress = 0;
	let currentProcessed = 0;
	let animationInterval = null;

	// ========================================
	// 2. INITIALIZATION
	// ========================================
	$( document ).ready( function () {
		initializeModals();
		initializeEventHandlers();
		initializeDataTables();
		initializeQuickEdit();
		initializeChatbotPreview();
		initializeSettingsTabs();
		initializeBulkActions();
		initializeSelectAllCheckboxes();
		initializeBulkScanResumeModal();
	} );

	// ========================================
	// 3. MODAL MANAGEMENT
	// ========================================

	/**
	 * Initialize transparency and chatbot modals
	 */
	function initializeModals() {
		createTransparencyModal();
		createChatbotModal();
		setupModalEventHandlers();
	}

	/**
	 * Create transparency preview modal
	 */
	function createTransparencyModal() {
		if ( ! $( '#admin-transparency-preview-modal' ).length ) {
			const transparencyModalHtml =
				'<div id="admin-transparency-preview-modal" class="admin-transparency-modal" style="display: none;">' +
				'<div class="admin-transparency-modal-content">' +
				'<span class="admin-transparency-modal-close">&times;</span>' +
				'<h3>' +
				getAiIcon( 20, '#667eea' ) +
				' ' +
				escapeHtml( i18n.aiDisclosure ) +
				'</h3>' +
				'<p id="admin-transparency-modal-message">' +
				escapeHtml( i18n.contentNotice ) +
				'</p>' +
				'</div>' +
				'</div>';
			$( 'body' ).append( transparencyModalHtml );
		}
	}

	/**
	 * Create chatbot preview modal
	 */
	function createChatbotModal() {
		if ( ! $( '#admin-chatbot-preview-modal' ).length ) {
			const modalHtml =
				'<div id="admin-chatbot-preview-modal" class="admin-chatbot-modal" style="display: none;">' +
				'<div class="admin-chatbot-modal-content">' +
				'<span class="admin-chatbot-modal-close">&times;</span>' +
				'<h3>' +
				getAiIcon( 20, '#667eea' ) +
				' ' +
				escapeHtml( i18n.aiDisclosure ) +
				'</h3>' +
				'<p id="admin-chatbot-modal-message">' +
				escapeHtml( i18n.chatbotNotice ) +
				'</p>' +
				'</div>' +
				'</div>';
			$( 'body' ).append( modalHtml );
		}
	}

	/**
	 * Setup all modal event handlers
	 */
	function setupModalEventHandlers() {
		// Transparency modal trigger.
		$( document ).on(
			'click',
			'.ai-transparency-modal-trigger-preview',
			function ( e ) {
				e.preventDefault();
				e.stopPropagation();

				const message =
					$( '#notice_message' ).val() ||
					i18n.contentNotice;
				$( '#admin-transparency-modal-message' ).text( message );
				$( '#admin-transparency-preview-modal' ).fadeIn( 300 );
			}
		);

		// Transparency modal close (X button).
		$( document ).on(
			'click',
			'.admin-transparency-modal-close',
			function ( e ) {
				e.preventDefault();
				e.stopPropagation();
				$( '#admin-transparency-preview-modal' ).fadeOut( 300 );
			}
		);

		// Transparency modal close (outside click).
		$( document ).on(
			'click',
			'#admin-transparency-preview-modal',
			function ( e ) {
				if ( e.target === this ) {
					$( this ).fadeOut( 300 );
				}
			}
		);

		// Chatbot modal trigger.
		$( document ).on( 'click', '#chatbot-preview-modal', function ( e ) {
			e.preventDefault();
			e.stopPropagation();

			const message =
				$( '#chatbot_notice_message' ).val() ||
				i18n.chatbotNotice;
			$( '#admin-chatbot-modal-message' ).text( message );
			$( '#admin-chatbot-preview-modal' ).fadeIn( 300 );
		} );

		// Chatbot modal close (X button).
		$( document ).on(
			'click',
			'.admin-chatbot-modal-close',
			function ( e ) {
				e.preventDefault();
				e.stopPropagation();
				$( '#admin-chatbot-preview-modal' ).fadeOut( 300 );
			}
		);

		// Chatbot modal close (outside click).
		$( document ).on(
			'click',
			'#admin-chatbot-preview-modal',
			function ( e ) {
				if ( e.target === this ) {
					$( this ).fadeOut( 300 );
				}
			}
		);

		// Close all modals on Escape key.
		$( document ).on( 'keydown', function ( e ) {
			if ( e.key === 'Escape' ) {
				$( '#admin-transparency-preview-modal' ).fadeOut( 300 );
				$( '#admin-chatbot-preview-modal' ).fadeOut( 300 );
			}
		} );
	}

	// ========================================
	// 4. SCAN FUNCTIONALITY
	// ========================================

	/**
	 * Initialize scan-related event handlers
	 */
	function initializeEventHandlers() {
		// Scan log toggle.
		$( document ).on( 'click', '.scan-log-toggle', handleScanLogToggle );

		// Scan button click.
		$( '#scan-ajax-button' ).on( 'click', handleScanButtonClick );
	}

	/**
	 * Initialize bulk scan resume modal.
	 */
	function initializeBulkScanResumeModal() {
		if ( typeof euaiactreadyAjax === 'undefined' ) {
			return;
		}

		const $modal = $( '#euaiactready-bulk-scan-modal' );
		if ( ! $modal.length ) {
			return;
		}

		function showNotice( type, message ) {
			const notice = $(
				'<div class="notice notice-' +
					type +
					' is-dismissible"><p></p></div>'
			);
			notice.find( 'p' ).text( message );
			$( '.wrap h1' ).first().after( notice );
		}

		function toggleModal( show ) {
			if ( show ) {
				$modal.addClass( 'is-active' );
			} else {
				$modal.removeClass( 'is-active' );
			}
		}

		function updateMessage( message ) {
			$( '#euaiactready-bulk-scan-message' ).text( message );
		}

		function autoSaveResults() {
			updateMessage( i18n.updatingLastScan );

			$.post( euaiactreadyAjax.ajax_url, {
				action: 'euaiactready_flush_bulk_scan_buffer',
				nonce: euaiactreadyAjax.nonce,
			} )
				.done( function ( response ) {
					if ( response && response.success ) {
						updateMessage( i18n.updateSucceeded );
						setTimeout( function () {
							toggleModal( false );
							showNotice( 'success', i18n.scanSaved );
						}, 1000 );
					} else {
						updateMessage( i18n.updateFailed );
						setTimeout( function () {
							toggleModal( false );
							showNotice( 'error', i18n.errorOccurred );
						}, 1500 );
					}
				} )
				.fail( function () {
					updateMessage( i18n.updateFailed );
					setTimeout( function () {
						toggleModal( false );
						showNotice( 'error', i18n.errorOccurred );
					}, 1500 );
				} );
		}

		function checkBuffer() {
			$.post( euaiactreadyAjax.ajax_url, {
				action: 'euaiactready_check_bulk_scan_buffer',
				nonce: euaiactreadyAjax.nonce,
			} ).done( function ( response ) {
				if (
					response &&
					response.success &&
					response.data &&
					response.data.count > 0
				) {
					toggleModal( true );
					// Automatically save results after showing modal
					setTimeout( autoSaveResults, 500 );
				}
			} );
		}

		const modalCount = parseInt( $modal.data( 'bufferCount' ), 10 );

		if ( ! isNaN( modalCount ) && modalCount > 0 ) {
			toggleModal( true );
			// Automatically save results after showing modal
			setTimeout( autoSaveResults, 500 );
		} else if ( typeof euaiactreadyAjax.bulkScanBufferCount === 'number' ) {
			if ( euaiactreadyAjax.bulkScanBufferCount > 0 ) {
				toggleModal( true );
				// Automatically save results after showing modal
				setTimeout( autoSaveResults, 500 );
			}
		} else {
			checkBuffer();
		}
	}

	/**
	 * Handle scan log toggle
	 *
	 * @param e The event object.
	 */
	function handleScanLogToggle( e ) {
		e.preventDefault();
		const $content = $( this ).next( '.scan-log-content' );
		const $icon = $( this ).find( '.toggle-icon' );

		$content.slideToggle( 300 );

		if ( $content.is( ':visible' ) ) {
			$icon.html(
				'<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" class="scan-toggle-icon"><path d="M7 10l5 5 5-5z"/></svg>'
			);
		} else {
			$icon.html(
				'<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" class="scan-toggle-icon"><path d="M10 7l5 5-5 5z"/></svg>'
			);
		}
	}

	/**
	 * Handle scan button click - initiates chunked scan
	 *
	 * @param e The event object.
	 */
	function handleScanButtonClick( e ) {
		e.preventDefault();

		const $btn = $( this );
		const $container = $( '#live-scan-container' );
		const $log = $( '#live-scan-log' );

		// Disable button and add loading spinner.
		$btn.prop( 'disabled', true ).html(
			'<span class="dashicons dashicons-update-alt scan-button-icon"></span>' +
				escapeHtml( i18n.scanning )
		);

		// Show warning notice.
		$( '.scan-warning-notice' ).slideDown();

		// Reset progress tracking.
		currentProgress = 0;
		currentProcessed = 0;
		if ( animationInterval ) {
			clearInterval( animationInterval );
		}

		// Show and clear log container.
		$container.slideDown();
		$log.html( '' );
		$( '.live-indicator' )
			.show()
			.text( '● ' + i18n.liveScanning );

		// Add progress bar.
		$( '#scan-progress-wrapper' ).html(
			'<div class="scan-progress-container">' +
				'<div class="scan-progress-bar">' +
				'<div class="scan-progress-fill"></div>' +
				'</div>' +
				'<div class="scan-progress-text">' +
				escapeHtml( i18n.scanStarting ) +
				'</div>' +
				'</div>'
		);

		addLogEntry( 'info', i18n.scanInitiating );
		processChunk( 0, $btn );
	}

	/**
	 * Process a single chunk of the scan
	 *
	 * @param chunkNumber The current chunk index being processed.
	 * @param $btn        The scan button jQuery object.
	 */
	function processChunk( chunkNumber, $btn ) {
		$.ajax( {
			url: euaiactreadyAjax.ajax_url,
			type: 'POST',
			data: {
				action: 'euaiactready_chunk_scan',
				nonce: euaiactreadyAjax.nonce,
				chunk: chunkNumber,
			},
			success( response ) {
				if ( response.success && response.data ) {
					const data = response.data;

					animateProgress(
						data.progress,
						data.processed,
						data.total
					);

					if ( data.found_in_chunk > 0 ) {
						addLogEntry(
							'detection',
							formatString(
								i18n.chunkFound,
								chunkNumber + 1,
								data.found_in_chunk
							)
						);
					} else {
						addLogEntry(
							'info',
							formatString( i18n.chunkNone, chunkNumber + 1 )
						);
					}

					if ( data.done ) {
						handleScanComplete( data, $btn );
					} else {
						processChunk( data.chunk, $btn );
					}
				} else {
					handleScanError(
						response.data ? response.data.message : i18n.unknownError,
						$btn
					);
				}
			},
			error( xhr, status, error ) {
				handleScanError(
					formatString( i18n.networkErrorDetails, error ),
					$btn
				);
			},
		} );
	}

	/**
	 * Handle scan completion
	 *
	 * @param data The response data from the scan.
	 * @param $btn The scan button jQuery object.
	 */
	function handleScanComplete( data, $btn ) {
		if ( animationInterval ) {
			clearInterval( animationInterval );
		}

		// Hide warning notice.
		$( '.scan-warning-notice' ).slideUp();

		$( '.live-indicator' )
			.html(
				'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" class="scan-complete-icon"><path d="M20 6L9 17L4 12" stroke="#388e3c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
				escapeHtml( i18n.liveComplete )
			)
			.addClass( 'scan-complete' );
		$( '.scan-progress-fill' ).css( 'width', '100%' ).text( '100%' );
		$( '.scan-progress-text' ).html(
			escapeHtml( i18n.scanComplete ) +
				' <svg width="16" height="16" viewBox="0 0 24 24" fill="none" class="scan-success-icon"><circle cx="12" cy="12" r="10" stroke="#4CAF50" stroke-width="2" fill="none"/><path d="M8 12L11 15L16 9" stroke="#4CAF50" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
		);

		$btn.prop( 'disabled', false ).html(
			'<span class="dashicons dashicons-update scan-refresh-icon"></span>' +
				escapeHtml( i18n.scanAgain )
		);

		addLogEntry(
			'complete',
			formatString(
				i18n.scanSummary,
				data.total_scanned,
				data.total_found
			)
		);

		showResultsNotice( data.total_found );
	}

	/**
	 * Handle scan error
	 *
	 * @param message The error message.
	 * @param $btn    The scan button jQuery object.
	 */
	function handleScanError( message, $btn ) {
		// Hide warning notice.
		$( '.scan-warning-notice' ).slideUp();

		$( '.live-indicator' ).hide();
		$btn.prop( 'disabled', false ).text( i18n.scanNow );
		addLogEntry( 'error', formatString( i18n.errorDetails, message ) );
	}

	/**
	 * Animate progress bar smoothly
	 *
	 * @param targetProgress  The target progress percentage.
	 * @param targetProcessed The target number of processed items.
	 * @param total           The total number of items.
	 */
	function animateProgress( targetProgress, targetProcessed, total ) {
		if ( animationInterval ) {
			clearInterval( animationInterval );
		}

		const progressStep = ( targetProgress - currentProgress ) / 20;
		const processedStep = ( targetProcessed - currentProcessed ) / 20;
		let frameCount = 0;

		animationInterval = setInterval( function () {
			frameCount++;
			currentProgress += progressStep;
			currentProcessed += processedStep;

			if ( frameCount >= 20 || currentProgress >= targetProgress ) {
				currentProgress = targetProgress;
				currentProcessed = targetProcessed;
				clearInterval( animationInterval );
			}

			const displayProgress = Math.round( currentProgress );
			const displayProcessed = Math.round( currentProcessed );

			$( '.scan-progress-fill' )
				.css( 'width', displayProgress + '%' )
				.text( displayProgress + '%' );
			$( '.scan-progress-text' ).text(
				formatString(
					i18n.scanProgress,
					displayProcessed,
					total,
					displayProgress
				)
			);
		}, 50 );
	}

	/**
	 * Show results notice after scan
	 *
	 * @param total The total number of AI images found.
	 */
	function showResultsNotice( total ) {
		if ( $( '.live-results-notice' ).length === 0 ) {
			const refreshBtn =
				'<button type="button" class="button button-secondary scan-refresh-button">' +
				escapeHtml( i18n.refreshPage ) +
				'</button>';
			const type = total > 0 ? 'success' : 'info';
			const title =
				total > 0
					? formatString( i18n.resultsFound, total )
					: i18n.resultsNone;
			const hint =
				total > 0 ? i18n.resultsFoundHint : i18n.resultsNoneHint;

			const notice =
				'<div class="notice notice-' +
				type +
				' live-results-notice"><p><strong>' +
				escapeHtml( title ) +
				'</strong> ' +
				escapeHtml( hint ) +
				' ' +
				refreshBtn +
				'</p></div>';

			$( '.euaiactready-stats' ).before( notice );

			// Attach event handler via delegation.
			$( document ).on( 'click', '.scan-refresh-button', function () {
				location.reload();
			} );
		}
	}

	/**
	 * Add log entry to scan log
	 *
	 * @param type    The log entry type (info, detection, error, complete).
	 * @param message The log message.
	 */
	function addLogEntry( type, message ) {
		const $log = $( '#live-scan-log' );
		const time = new Date().toLocaleTimeString( 'en-US', {
			hour12: false,
		} );
		const $entry = $(
			'<div class="log-entry log-entry-' +
				type +
				'">[' +
				time +
				'] ' +
				message +
				'</div>'
		);
		$log.append( $entry );
		$log.scrollTop( $log[ 0 ].scrollHeight );
	}

	// ========================================
	// 5. DATATABLE INITIALIZATION
	// ========================================

	/**
	 * Translated table controls.
	 *
	 * @param {string} type 'content' or 'images'.
	 * @return {Object} DataTables language options.
	 */
	function tableLanguage( type ) {
		const isContent = 'content' === type;
		const paginate = {
			first: i18n.tableFirst,
			last: i18n.tableLast,
			next: i18n.tableNext,
			previous: i18n.tablePrevious,
		};

		return {
			search: isContent ? i18n.tableSearchContent : i18n.tableSearchImages,
			lengthMenu: i18n.tableLengthMenu,
			info: isContent ? i18n.tableInfoContent : i18n.tableInfoImages,
			infoEmpty: isContent
				? i18n.tableEmptyContent
				: i18n.tableEmptyImages,
			infoFiltered: isContent
				? i18n.tableFilteredItems
				: i18n.tableFilteredImages,
			zeroRecords: isContent
				? i18n.tableNoMatchContent
				: i18n.tableNoMatchImages,
			paginate,
			aria: {
				orderable: i18n.tableSort,
				orderableReverse: i18n.tableSortReverse,
				orderableRemove: i18n.tableSortRemove,
				paginate,
			},
		};
	}

	/**
	 * Initialize all DataTables
	 */
	function initializeDataTables() {
		initializeAIContentTable();
		initializeAIImagesTable();
		initializeUnmarkedTable();
	}

	/**
	 * Remove a row through its DataTable so paging and totals stay correct.
	 *
	 * @param tableSelector The table the row belongs to.
	 * @param row           The row element.
	 */
	function removeTableRow( tableSelector, row ) {
		const table = $( tableSelector ).DataTable();
		table.row( row ).remove().draw( false );

		// Reload to show the empty state.
		if ( ! table.rows().count() ) {
			location.reload();
		}
	}

	/**
	 * Initialize AI Content table
	 */
	function initializeAIContentTable() {
		if ( $( '#euaiactready-content-table' ).length ) {
			$( '#euaiactready-content-table' ).DataTable( {
				order: [ [ 5, 'desc' ] ],
				pageLength: 10,
				language: tableLanguage( 'content' ),
				columnDefs: [
					{ orderable: false, targets: 0 },
					{ type: 'html-num-fmt', targets: 5, className: 'dt-left' },
				],
			} );
		}
	}

	/**
	 * Initialize AI Images table
	 */
	function initializeAIImagesTable() {
		if ( $( '#euaiactready-images-table' ).length ) {
			$( '#euaiactready-images-table' ).DataTable( {
				order: [ [ 5, 'desc' ] ],
				pageLength: 10,
				language: tableLanguage( 'images' ),
				columnDefs: [ { orderable: false, targets: [ 0, 1 ] } ],
			} );
		}
	}

	/**
	 * Initialize Unmarked table
	 */
	function initializeUnmarkedTable() {
		if ( $( '#euaiactready-unmarked-table' ).length ) {
			$( '#euaiactready-unmarked-table' ).DataTable( {
				order: [ [ 4, 'desc' ] ],
				pageLength: 10,
				autoWidth: false,
				columnDefs: [
					{ orderable: false, targets: [ 0, 1, 5 ] },
					{ width: '40px', targets: 0 },
					{ width: '80px', targets: 1 },
				],
				language: tableLanguage( 'images' ),
			} );
		}
	}

	// ========================================
	// 6. AI CONTENT MANAGEMENT
	// ========================================

	/**
	 * Initialize Quick Edit functionality
	 */
	function initializeQuickEdit() {
		if ( typeof inlineEditPost !== 'undefined' ) {
			const $wpInlineEdit = inlineEditPost.edit;
			inlineEditPost.edit = function ( id ) {
				$wpInlineEdit.apply( this, arguments );

				let postId = 0;
				if ( typeof id === 'object' ) {
					postId = parseInt( this.getId( id ) );
				}

				if ( postId > 0 ) {
					const $row = $( '#post-' + postId );
					let aiContent = $row
						.find( '.ai-content-value' )
						.data( 'ai-content' );
					aiContent = String( aiContent );

					setTimeout( function () {
						const $editRow = $( '#edit-' + postId );
						const $select = $editRow.find(
							'select[name="euaiactready_content"]'
						);
						$select.val( aiContent );
					}, 100 );
				}
			};
		}

		setupContentEventHandlers();
	}

	/**
	 * Setup AI content event handlers
	 */
	function setupContentEventHandlers() {
		// Unmark AI content.
		$( document ).on(
			'click',
			'.euaiactready-unmark-content',
			handleUnmarkContent
		);

		// Toggle AI status.
		$( document ).on( 'click', '.ai-toggle-status', handleToggleAIStatus );
	}

	/**
	 * Handle unmark AI content
	 */
	function handleUnmarkContent() {
		const button = $( this );
		const postId = button.data( 'post-id' );

		if ( ! confirm( i18n.confirmUnmark ) ) {
			return;
		}

		button.prop( 'disabled', true ).text( i18n.unmarking );

		$.ajax( {
			url: euaiactreadyAjax.ajax_url,
			type: 'POST',
			data: {
				action: 'euaiactready_unmark_content',
				post_id: postId,
				nonce: euaiactreadyAjax.nonce,
			},
			success( response ) {
				if ( response.success ) {
					button.closest( 'tr' ).fadeOut( 400, function () {
						removeTableRow( '#euaiactready-content-table', this );
					} );
				} else {
					alert(
						response.data.message ||
							i18n.unmarkFailed
					);
					button
						.prop( 'disabled', false )
						.text( i18n.unmark );
				}
			},
			error() {
				alert( i18n.errorOccurred );
				button
					.prop( 'disabled', false )
					.text( i18n.unmark );
			},
		} );
	}

	/**
	 * Handle toggle AI status
	 *
	 * @param e The event object.
	 */
	function handleToggleAIStatus( e ) {
		e.preventDefault();

		const $link = $( this );
		const postId = $link.data( 'post-id' );
		const action = $link.data( 'action' );
		const nonce = $link.data( 'nonce' );

		$link.addClass( 'is-loading' );

		$.ajax( {
			url: euaiactreadyAjax.ajax_url,
			type: 'POST',
			data: {
				action: 'euaiactready_toggle_ai_status',
				post_id: postId,
				action_type: action,
				nonce,
			},
			success( response ) {
				if ( response.success ) {
					location.reload();
				} else {
					alert(
						response.data.message || i18n.toggleFailed
					);
					$link.removeClass( 'is-loading' );
				}
			},
			error() {
				alert( i18n.errorOccurred );
				$link.removeClass( 'is-loading' );
			},
		} );
	}

	// ========================================
	// 7. AI IMAGE MANAGEMENT
	// ========================================

	/**
	 * Setup AI image event handlers
	 */
	function setupImageEventHandlers() {
		// Unmark AI image.
		$( document ).on(
			'click',
			'.euaiactready-unmark-image',
			handleUnmarkImage
		);

		// Mark image as AI.
		$( document ).on(
			'click',
			'.euaiactready-mark-image',
			handleMarkImage
		);

		// Restore image to scan.
		$( document ).on(
			'click',
			'.euaiactready-restore-btn',
			handleRestoreImage
		);
	}

	/**
	 * Handle unmark AI image
	 */
	function handleUnmarkImage() {
		const button = $( this );
		const attachmentId = button.data( 'attachment-id' );

		if ( ! confirm( i18n.confirmUnmarkImage ) ) {
			return;
		}

		button.prop( 'disabled', true ).text( i18n.unmarking );

		$.ajax( {
			url: euaiactreadyAjax.ajax_url,
			type: 'POST',
			data: {
				action: 'euaiactready_unmark_image',
				attachment_id: attachmentId,
				nonce: euaiactreadyAjax.nonce,
			},
			success( response ) {
				if ( response.success ) {
					button.closest( 'tr' ).fadeOut( 400, function () {
						const currentTotal =
							parseInt(
								$( '.euaiactready-stats .stat-card' )
									.eq( 3 )
									.find( 'h3' )
									.text()
							) || 0;
						if ( currentTotal > 0 ) {
							$( '.euaiactready-stats .stat-card' )
								.eq( 3 )
								.find( 'h3' )
								.text( currentTotal - 1 );
						}

						updateTabCount( 'detected', -1 );
						updateTabCount( 'unmarked', 1 );
						removeTableRow( '#euaiactready-images-table', this );
					} );
				} else {
					alert( response.data.message || i18n.unmarkImageFailed );
					button.prop( 'disabled', false ).text( i18n.unmarkAsAi );
				}
			},
			error() {
				alert( i18n.errorOccurred );
				button.prop( 'disabled', false ).text( i18n.unmarkAsAi );
			},
		} );
	}

	/**
	 * Handle mark image as AI
	 *
	 * @param e The event object.
	 */
	function handleMarkImage( e ) {
		e.preventDefault();
		const button = $( this );
		const attachmentId = button.data( 'attachment-id' );

		if ( ! confirm( i18n.confirmMarkImage ) ) {
			return;
		}

		button.closest( '.row-actions' ).addClass( 'is-loading' );

		$.ajax( {
			url: euaiactreadyAjax.ajax_url,
			type: 'POST',
			data: {
				action: 'euaiactready_mark_image_as_ai',
				attachment_id: attachmentId,
				nonce: euaiactreadyAjax.nonce,
			},
			success( response ) {
				if ( response.success ) {
					button.closest( 'tr' ).fadeOut( 400, function () {
						updateTabCount( 'unmarked', -1 );
						updateTabCount( 'detected', 1 );
						removeTableRow( '#euaiactready-unmarked-table', this );
					} );
				} else {
					alert(
						response.data.message || i18n.markImageFailed
					);
					button
						.closest( '.row-actions' )
						.removeClass( 'is-loading' );
				}
			},
			error() {
				alert( i18n.errorOccurred );
				button.closest( '.row-actions' ).removeClass( 'is-loading' );
			},
		} );
	}

	/**
	 * Handle restore image to scan
	 */
	function handleRestoreImage() {
		const btn = $( this );
		const id = btn.data( 'id' );
		const nonce = btn.data( 'nonce' );

		if ( confirm( i18n.confirmRestore ) ) {
			btn.prop( 'disabled', true ).text( i18n.restoring );

			$.ajax( {
				url: euaiactreadyAjax.ajax_url,
				type: 'POST',
				data: {
					action: 'euaiactready_restore_image',
					attachment_id: id,
					nonce,
				},
				success( response ) {
					if ( response.success ) {
						updateTabCount( 'unmarked', -1 );
						removeTableRow(
							'#euaiactready-unmarked-table',
							btn.closest( 'tr' )
						);
					} else {
						alert( response.data.message || i18n.genericError );
						btn.prop( 'disabled', false ).text( i18n.includeInScan );
					}
				},
				error() {
					alert( i18n.networkError );
					btn.prop( 'disabled', false ).text( i18n.includeInScan );
				},
			} );
		}
	}

	// ========================================
	// 8. BULK ACTIONS
	// ========================================

	/**
	 * Initialize bulk action handlers
	 */
	function initializeBulkActions() {
		handleBulkAction(
			'#euaiactready-doaction-content',
			'#euaiactready-bulk-action-content',
			'content_ids[]',
			'content'
		);
		handleBulkAction(
			'#euaiactready-doaction-content-top',
			'#euaiactready-bulk-action-content-top',
			'content_ids[]',
			'content'
		);
		handleBulkAction(
			'#euaiactready-doaction-images',
			'#euaiactready-bulk-action-images',
			'image_ids[]',
			'image'
		);
		handleBulkAction(
			'#euaiactready-doaction-images-top',
			'#euaiactready-bulk-action-images-top',
			'image_ids[]',
			'image'
		);
		handleBulkAction(
			'#euaiactready-doaction-unmarked',
			'#euaiactready-bulk-action-unmarked',
			'post[]',
			'unmarked_image'
		);
		handleBulkAction(
			'#euaiactready-doaction-unmarked-top',
			'#euaiactready-bulk-action-unmarked-top',
			'post[]',
			'unmarked_image'
		);
		setupImageEventHandlers();
	}

	/**
	 * Handle bulk action execution
	 *
	 * @param triggerId    The trigger button selector.
	 * @param selectId     The select dropdown selector.
	 * @param checkboxName The checkbox name attribute.
	 * @param itemType     The item type for the action.
	 */
	function handleBulkAction( triggerId, selectId, checkboxName, itemType ) {
		$( document ).on( 'click', triggerId, function ( e ) {
			e.preventDefault();

			const action = $( selectId ).val();

			if ( action === '-1' ) {
				alert( i18n.selectAction );
				return;
			}

			const ids = [];
			$( 'input[name="' + checkboxName + '"]:checked' ).each(
				function () {
					ids.push( $( this ).val() );
				}
			);

			if ( ids.length === 0 ) {
				alert( i18n.selectItems );
				return;
			}

			const actionText = $( selectId + ' option:selected' ).text();
			if (
				! confirm(
					formatString( i18n.confirmBulk, actionText, ids.length )
				)
			) {
				return;
			}

			const $btn = $( this );
			$btn.prop( 'disabled', true ).text( i18n.applying );

			$.ajax( {
				url: euaiactreadyAjax.ajax_url,
				type: 'POST',
				data: {
					action: 'euaiactready_bulk_action',
					bulk_action: action,
					item_type: itemType,
					ids,
					nonce: euaiactreadyAjax.nonce,
				},
				success( response ) {
					if ( response.success ) {
						location.reload();
					} else {
						alert( response.data.message || i18n.actionFailed );
						$btn.prop( 'disabled', false ).text( i18n.apply );
					}
				},
				error() {
					alert( i18n.networkError );
					$btn.prop( 'disabled', false ).text( i18n.apply );
				},
			} );
		} );
	}

	/**
	 * Initialize select all checkboxes
	 */
	function initializeSelectAllCheckboxes() {
		$( '#euaiactready-cb-select-all-content' ).on( 'change', function () {
			$( 'input[name="content_ids[]"]' ).prop( 'checked', this.checked );
		} );

		$( '#euaiactready-cb-select-all-images' ).on( 'change', function () {
			$( 'input[name="image_ids[]"]' ).prop( 'checked', this.checked );
		} );

		$( '#euaiactready-cb-select-all-unmarked' ).on( 'change', function () {
			$( 'input[name="post[]"]' ).prop( 'checked', this.checked );
		} );
	}

	// ========================================
	// 9. SETTINGS & PREVIEW
	// ========================================

	/**
	 * Initialize settings page tab switching
	 */
	function initializeSettingsTabs() {
		$( '.nav-tab' ).on( 'click', handleTabSwitch );
	}

	/**
	 * Handle tab switching with URL parameter update
	 *
	 * @param e The event object.
	 */
	function handleTabSwitch( e ) {
		if ( $( '.tab-content' ).length === 0 ) {
			return;
		}

		e.preventDefault();

		const url = $( this ).attr( 'href' );
		const urlParams = new URLSearchParams( url.split( '?' )[ 1 ] );
		const tab = urlParams.get( 'tab' ) || 'transparency';

		$( '.nav-tab' ).removeClass( 'nav-tab-active' );
		$( this ).addClass( 'nav-tab-active' );

		$( '.tab-content' ).hide();
		$( '#' + tab + '-tab' ).show();

		$( '#active_tab_field' ).val( tab );

		const newUrl = new URL( window.location );
		newUrl.searchParams.set( 'tab', tab );
		window.history.pushState( { path: newUrl.href }, '', newUrl.href );
	}

	/**
	 * Initialize chatbot preview functionality
	 */
	function initializeChatbotPreview() {
		$( '#chatbot_notice_message' ).on( 'change keyup', function () {
			updateChatbotPreview();
		} );

		updateChatbotPreview();
	}

	/**
	 * Update chatbot preview with custom message
	 */
	function updateChatbotPreview() {
		const message =
			$( '#chatbot_notice_message' ).val() ||
			i18n.chatbotNotice;

		$( '#chatbot-preview-banner .chatbot-preview-message' ).text(
			message.substring( 0, 80 )
		);
		$( '#chatbot-preview-inline .chatbot-preview-message' ).text(
			message.substring( 0, 60 )
		);
		$( '#chatbot-preview-badge' ).attr( 'title', message );
		$( '#chatbot-preview-tooltip' ).attr( 'data-tooltip', message );
		$( '#chatbot-preview-modal' ).attr( 'title', message );
		$( '#admin-chatbot-modal-message' ).text( message );
	}

	// ========================================
	// 10. UTILITY FUNCTIONS
	// ========================================

	/**
	 * Fill the %s, %d and numbered placeholders of a translated string.
	 *
	 * @param {string}    template Translated string.
	 * @param {...*}      values   Replacement values in the original order.
	 * @return {string} The filled string.
	 */
	function formatString( template, ...values ) {
		let next = 0;

		return String( template ).replace(
			/%(?:(\d+)\$)?[sd]|%%/g,
			function ( match, position ) {
				if ( '%%' === match ) {
					return '%';
				}

				return values[ position ? position - 1 : next++ ];
			}
		);
	}

	/**
	 * Escape text before it is added to an HTML string.
	 *
	 * @param {string} text Plain text.
	 * @return {string} Escaped text.
	 */
	function escapeHtml( text ) {
		return $( '<div>' ).text( text ).html();
	}

	/**
	 * Update tab count
	 *
	 * @param tabType The tab type identifier.
	 * @param change  The count change (+1 or -1).
	 */
	function updateTabCount( tabType, change ) {
		let $tab = null;

		$( '.nav-tab-wrapper a' ).each( function () {
			const href = $( this ).attr( 'href' );
			if ( href && href.indexOf( 'tab=' + tabType ) !== -1 ) {
				$tab = $( this );
				return false;
			}
		} );

		if ( $tab && $tab.length ) {
			const $countSpan = $tab.find( '.count' );
			const currentText = $countSpan.text().replace( /[()]/g, '' );
			const currentCount =
				parseInt( currentText.replace( /\D/g, '' ), 10 ) || 0;
			const newCount = currentCount + change;

			$countSpan.text(
				'(' +
					newCount.toLocaleString(
						document.documentElement.lang || undefined
					) +
					')'
			);
		}
	}

	/**
	 * Get AI icon SVG - matches PHP get_ai_icon
	 *
	 * @param size  The icon size in pixels.
	 * @param color The icon fill color.
	 * @return The SVG icon markup.
	 */
	function getAiIcon( size, color ) {
		return (
			'<svg xmlns="http://www.w3.org/2000/svg" width="' +
			size +
			'" height="' +
			size +
			'" viewBox="0 0 24 24" fill="' +
			color +
			'" stroke="none" class="eu-ai-act-ready-icon"><path d="M13 2L3 14h8l-1 8 10-12h-8l1-8z"/></svg>'
		);
	}
} )( jQuery );
