import React from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Card, CardBody, Button } from '@heroui/react';
import { Download, Share2, ArrowLeft } from 'lucide-react';
import { useGetInvoiceById, useGetInvoiceLink } from '../hooks';
import moment from 'moment';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import showToast from '@rofodio/utils/show-toast';
import { jsPDF } from 'jspdf';

const BillingDetailsPage: React.FC = () => {
  const { invoiceId } = useParams<{ invoiceId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const invoiceFromState = location.state?.invoice;

  // Only fetch invoice by ID if not in location.state or if state data is invalid
  const {
    data: fetchedInvoice,
    isLoading,
    isError,
  } = useGetInvoiceById(invoiceId || '', {
    enabled: !invoiceFromState || invoiceFromState?.id !== invoiceId,
  });

  const invoice = invoiceFromState?.id === invoiceId ? invoiceFromState : fetchedInvoice;

  const { mutate: getInvoiceLink, isPending: isLinkLoading } = useGetInvoiceLink();

  const handleShareInvoice = () => {
    if (!invoice?.id) return;

    getInvoiceLink(
      { id: invoice.id },
      {
        onSuccess: data => {
          navigator.clipboard.writeText(data || '');
          showToast('Invoice link copied to clipboard!', 'success');
        },
        onError: () => {
          showToast('Failed to generate invoice link. Please try again.', 'error');
        },
      }
    );
  };

  if (isLoading)
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <LoadingSpinner size="lg" />
        <p className="text-gray-600">Loading Invoice Details...</p>
      </div>
    );

  if (isError) {
    return (
      <div className="p-6 space-y-6 m-6 border dark:border-gray-600 rounded-3xl bg-white dark:bg-gray-800">
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">Error Loading Invoice</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">There was an error loading the invoice details. Please try again later.</p>
          <Button color="primary" variant="solid" startContent={<ArrowLeft className="w-4 h-4" />} onPress={() => navigate('/billing')}>
            Back to Billing
          </Button>
        </div>
      </div>
    );
  }

  if (!invoice && !isLoading && !isError) {
    return (
      <div className="p-6 space-y-6 m-6 border dark:border-gray-600 rounded-3xl bg-white dark:bg-gray-800">
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">Invoice Not Found</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">The requested invoice could not be found.</p>
          <Button color="primary" variant="solid" startContent={<ArrowLeft className="w-4 h-4" />} onPress={() => navigate('/billing')}>
            Back to Billing
          </Button>
        </div>
      </div>
    );
  }

  // Format amounts and dates
  const baseAmount = invoice.amount_due / 100;
  const tax = invoice.total_taxes?.reduce((sum: number, tax: { amount: number }) => sum + tax.amount, 0) || 0;
  const shippingFee = invoice.amount_shipping / 100 || 0;

  const handleDownloadInvoice = () => {
    const doc = new jsPDF();

    // Set document properties
    doc.setProperties({
      title: `Invoice ${invoice.number}`,
      subject: 'Invoice',
      author: 'ROFODIO',
      keywords: 'invoice, billing',
      creator: 'ROFODIO Billing System',
    });

    // Add logo and header
    doc.setFontSize(24);
    doc.setTextColor(40, 40, 40);
    doc.setFont('helvetica', 'bold');
    doc.text('ROFODIO', 105, 20, { align: 'center' });

    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.setFont('helvetica', 'normal');
    doc.text(invoice.account_name || 'ROFODIO', 105, 27, { align: 'center' });

    // Contact info section
    const contactInfo = [
      invoice.account_email ? `Email: ${invoice.account_email}` : '',
      invoice.customer_phone ? `Phone: ${invoice.customer_phone}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    if (contactInfo) {
      doc.text(contactInfo, 105, 34, { align: 'center' });
    }

    // Invoice title with colored underline
    doc.setFontSize(20);
    doc.setTextColor(40, 40, 40);
    doc.setFont('helvetica', 'bold');
    doc.text('INVOICE', 105, 45, { align: 'center' });

    doc.setDrawColor(0, 100, 200);
    doc.setLineWidth(0.5);
    doc.line(60, 47, 150, 47);

    // Invoice details table
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);

    // Left column
    doc.text('Invoice Number:', 20, 60);
    doc.text(invoice.number, 60, 60);

    doc.text('Invoice Date:', 20, 65);
    doc.text(moment.unix(invoice.created).format('MMM DD, YYYY hh:mm A'), 60, 65);

    doc.text('Period:', 20, 70);
    doc.text(`${moment.unix(invoice.period_start).format('MMM DD')} - ${moment.unix(invoice.period_end).format('MMM DD, YYYY')}`, 60, 70);

    // Right column
    doc.text('Status:', 120, 60);
    const statusText =
      invoice.status === 'paid' ? 'PAID' : invoice.status === 'open' ? 'PENDING' : invoice.status === 'void' ? 'VOID' : 'IN PROGRESS';

    // Set text color based on status
    if (invoice.status === 'paid') {
      doc.setTextColor(0, 150, 0); // Green for paid
    } else if (invoice.status === 'void') {
      doc.setTextColor(200, 0, 0); // Red for void
    } else {
      doc.setTextColor(100, 100, 100); // Gray for others
    }
    doc.text(statusText, 150, 60);
    doc.setTextColor(100, 100, 100); // Reset to default gray

    if (invoice.status_transitions?.paid_at) {
      doc.text('Paid On:', 120, 65);
      doc.text(moment.unix(invoice.status_transitions.paid_at).format('MMM DD, YYYY'), 150, 65);
    }

    // Billing Information
    doc.setFontSize(12);
    doc.setTextColor(40, 40, 40);
    doc.setFont('helvetica', 'bold');
    doc.text('BILL TO:', 20, 85);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(invoice.customer_name || invoice.customer_email || '', 20, 90);

    if (invoice.customer_phone) {
      doc.text(`Phone: ${invoice.customer_phone}`, 20, 95);
    }

    if (invoice.customer_address) {
      const addressLines = [
        invoice.customer_address.line1,
        invoice.customer_address.line2,
        `${invoice.customer_address.city || ''}${invoice.customer_address.state ? `, ${invoice.customer_address.state}` : ''} ${invoice.customer_address.postal_code || ''}`,
        invoice.customer_address.country,
      ].filter(Boolean);

      addressLines.forEach((line, i) => {
        doc.text(line || '', 20, 95 + (i + 1) * 5);
      });
    }

    // Items Table
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.setFillColor(0, 100, 200);
    doc.rect(20, 120, 170, 8, 'F');
    doc.text('DESCRIPTION', 25, 125);
    doc.text('AMOUNT', 160, 125, { align: 'right' });

    // Item Rows
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(40, 40, 40);

    let yPos = 135;
    invoice.lines?.data?.forEach((line: any) => {
      const description = line.description || line.product?.name || '';
      const amount = `$${(line.amount / 100).toFixed(2)}`;

      // Split long descriptions into multiple lines
      const maxLineLength = 80;
      if (description.length > maxLineLength) {
        const lines = doc.splitTextToSize(description, maxLineLength);
        doc.text(lines, 25, yPos);
        doc.text(amount, 160, yPos + (lines.length - 1) * 5, { align: 'right' });
        yPos += lines.length * 5;
      } else {
        doc.text(description, 25, yPos);
        doc.text(amount, 160, yPos, { align: 'right' });
        yPos += 7;
      }
    });

    // Summary section
    doc.setDrawColor(200, 200, 200);
    doc.line(120, yPos + 10, 190, yPos + 10);

    doc.text('Subtotal:', 140, yPos + 20, { align: 'right' });
    doc.text(`$${baseAmount.toFixed(2)}`, 190, yPos + 20, { align: 'right' });

    if (tax > 0) {
      doc.text('Tax:', 140, yPos + 25, { align: 'right' });
      doc.text(`$${tax.toFixed(2)}`, 190, yPos + 25, { align: 'right' });
    }

    if (shippingFee > 0) {
      doc.text('Shipping:', 140, yPos + 30, { align: 'right' });
      doc.text(`$${shippingFee.toFixed(2)}`, 190, yPos + 30, { align: 'right' });
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('TOTAL:', 140, yPos + 40, { align: 'right' });
    doc.text(`$${(baseAmount + tax + shippingFee).toFixed(2)}`, 190, yPos + 40, { align: 'right' });

    // Payment Information
    if (invoice.payment_settings?.payment_method_types?.length) {
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text('Payment Methods Accepted:', 20, yPos + 60);
      doc.text(invoice.payment_settings.payment_method_types.map((type: string) => type.toUpperCase()).join(', '), 70, yPos + 60);
    }

    // Footer with company info
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.setFont('helvetica', 'normal');

    const footerY = 280;
    doc.text('Thank you for your business!', 105, footerY, { align: 'center' });

    if (invoice.account_email) {
      doc.text(`Questions? Contact us at ${invoice.account_email}`, 105, footerY + 5, { align: 'center' });
    }

    doc.text('ROFODIO Billing System', 105, footerY + 10, { align: 'center' });
    doc.text(moment().format('MM/DD/YYYY hh:mm A'), 105, footerY + 15, { align: 'center' });

    doc.save(`invoice_${invoice.number}.pdf`);
  };

  return (
    <div className="p-6 space-y-6 m-6 border dark:border-gray-600 rounded-3xl bg-white dark:bg-gray-800">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Button
            isIconOnly
            variant="light"
            onPress={() => navigate('/billing')}
            className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-4xl font-semibold text-gray-900 dark:text-white">Invoice Details</h1>
        </div>
        <div className="flex items-center gap-3">
          <Button
            isIconOnly
            variant="light"
            className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white border rounded-full bg-gray-50 dark:bg-gray-700 dark:border-gray-600"
            onPress={handleDownloadInvoice}>
            <Download className="w-5 h-5" />
          </Button>
          <Button
            isIconOnly
            variant="light"
            isDisabled={isLinkLoading}
            onPress={handleShareInvoice}
            className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white border rounded-full bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
            <Share2 className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Invoice Number */}
      <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8">Invoice #{invoice.number}</h2>

      {/* Invoice Details Card */}
      <Card className="shadow-none border dark:border-gray-600 bg-gray-50 dark:bg-gray-800">
        <CardBody className="dark:bg-gray-700/50 ">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 px-3 pb-3 bt-2">
            {/* Left Column */}
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Plan</h3>
                <span className="text-lg font-medium text-gray-900 dark:text-white">{invoice.lines?.data[0]?.product?.name || 'Unknown'}</span>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Invoice Date</h3>
                <p className="text-lg font-medium text-gray-900 dark:text-white">{moment.unix(invoice.created).format('MMM DD, YYYY')}</p>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Workspace</h3>
                <p className="text-lg font-medium text-gray-900 dark:text-white">{invoice.customer_name || invoice.customer_email || 'Unknown'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Invoice Time</h3>
                <p className="text-lg font-medium text-gray-900 dark:text-white">{moment.unix(invoice.created).format('hh:mm A')}</p>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Payment Section */}
      <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-8">Payment</h2>
      <Card className="shadow-none border dark:border-gray-600 bg-gray-50 dark:bg-gray-800">
        <CardBody className="dark:bg-gray-700/50 ">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 px-3 pb-3 bt-2">
            {/* Left Column */}
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Amount</h3>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">${baseAmount.toFixed(2)}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Shipping Fee</h3>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">${shippingFee.toFixed(2)}</p>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Tax</h3>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">${tax.toFixed(2)}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Status</h3>
                <span className="text-lg font-medium text-gray-900 dark:text-white">
                  {invoice.status === 'paid'
                    ? 'Completed'
                    : invoice.status === 'open'
                      ? 'Pending'
                      : invoice.status === 'void'
                        ? 'Failed'
                        : 'In Progress'}
                </span>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default BillingDetailsPage;
